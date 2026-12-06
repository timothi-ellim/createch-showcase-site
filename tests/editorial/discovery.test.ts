import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID, createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { event, themes, fixture } from './helpers.ts';
import { freezeSnapshot, readSnapshot } from '../../src/lib/content-schema.ts';
import {
  eventDateTime,
  eventSummary,
  eventStructuredData,
  jsonLd,
} from '../../src/lib/discovery.ts';
import { socialImage } from '../../src/lib/social-image.ts';
import { runAstroBuild } from '../../editorial/publisher.ts';

test('event copy keeps historical snapshots readable and uses London offsets, without invented ticket or access claims', () => {
  const { description: _, shortDescription: __, ...legacyEvent } = event;
  const legacy = freezeSnapshot({
    schemaVersion: 1,
    publicationStatus: 'synthetic-local-only',
    event: legacyEvent,
    themes,
    projects: [],
  });
  assert.equal(readSnapshot(legacy).revision, legacy.revision);
  assert.equal(Object.hasOwn(legacy.event, 'description'), false);
  assert.equal(eventDateTime(event, '11:00'), '2026-10-28T11:00:00+00:00');
  assert.equal(
    eventDateTime({ ...event, date: '2026-07-28' }, '11:00'),
    '2026-07-28T11:00:00+01:00',
  );
  const data = eventStructuredData({
    ...event,
    publicSiteUrl: 'https://discovery.example.invalid/',
  })!;
  assert.equal(data.description, eventSummary(event));
  assert.equal(Object.hasOwn(data, "eventStatus"), false);
  assert.equal(data.location.address.postalCode, 'LE1 6RN');
  for (const key of ['offers', 'isAccessibleForFree', 'performer', 'organizer'])
    assert.equal(Object.hasOwn(data, key), false);
  assert.ok(!jsonLd({ text: '</script><script>bad</script>' }).includes('<'));
});

test('sharing cards are PNGs at the declared dimensions, including long and XML-sensitive public text', async () => {
  for (const project of [
    undefined,
    {
      ...fixture,
      title: 'A & B "C" '.repeat(24),
      maker: 'A very long public name '.repeat(6),
    },
  ]) {
    const bytes = await socialImage(event, project);
    const metadata = await sharp(bytes).metadata();
    assert.equal(metadata.format, 'png');
    assert.equal(metadata.width, 1200);
    assert.equal(metadata.height, 630);
    assert.equal(metadata.exif, undefined);
  }
});

test(
  'production-mode discovery output is static, canonical, crawlable and shareable; private/utility pages stay noindex',
  { timeout: 120000 },
  async () => {
    // Isolated local test receipt for a reserved .invalid origin; never deployed.
    const directory = resolve(
      '.build-candidates',
      `discovery-test-${randomUUID()}`,
    );
    const site = join(directory, 'site');
    await mkdir(directory, { recursive: true });
    const snapshot = freezeSnapshot({
      schemaVersion: 1,
      publicationStatus: 'approved-public',
      event: {
        ...event,
        programmeStatus: 'announcement',
        publicSiteUrl: 'https://discovery.example.invalid/',
        participants: [{ projectId: 'metadata-test', name: 'Metadata test' }],
      },
      themes,
      projects: [],
    });
    const input = join(directory, 'snapshot.json'),
      receipt = join(directory, 'local-test-receipt.json');
    await writeFile(input, JSON.stringify(snapshot));
    await writeFile(
      receipt,
      JSON.stringify({
        snapshotRevision: snapshot.revision,
        authorised: true,
        approvedBy: 'LOCAL AUTOMATED TEST ONLY',
        approvedAt: new Date().toISOString(),
      }),
    );
    await runAstroBuild(input, site, 'production', receipt);
    const home = await readFile(join(site, 'index.html'), 'utf8');
    assert.match(home, /<title>CreaTech Showcase 2026 \| Art &amp; Technology in Leicester<\/title>/);
    const sharing = await readFile(join(site, 'sharing/index.html'), 'utf8');
    assert.match(sharing, /href="\/sharing\/pack.zip"/);
    assert.match(sharing, /id="copy-invitation"[^>]*readonly/);
    assert.match(
      home,
      /rel="canonical" href="https:\/\/discovery\.example\.invalid\/"/,
    );
    assert.match(
      home,
      /name="robots" content="index, follow, max-image-preview:large"/,
    );
    assert.match(
      home,
      /property="og:image" content="https:\/\/discovery\.example\.invalid\/sharing\/preview\.png"/,
    );
    assert.match(home, /property="og:image:type" content="image\/png"/);
    assert.match(
      home,
      /property="og:image:secure_url" content="https:\/\/discovery\.example\.invalid\/sharing\/preview\.png"/,
    );
    assert.match(
      home,
      /name="twitter:image" content="https:\/\/discovery\.example\.invalid\/sharing\/preview\.png"/,
    );
    assert.match(home, /name="twitter:card" content="summary_large_image"/);
    const structured = JSON.parse(
      home.match(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
      )![1],
    );
    assert.equal(structured.startDate, '2026-10-28T11:00:00+00:00');
    assert.equal(structured.endDate, '2026-10-28T16:00:00+00:00');
    assert.equal(structured.description, eventSummary(event));
    assert.equal(Object.hasOwn(structured, "eventStatus"), false);
    assert.match(home, /The showcase has concluded/);
    assert.match(home, /href="\/retrospective\/"/);
    assert.match(home, /www.instagram.com\/reel\/DfZ15-SO2JG\/embed\//);
    assert.match(home, /www.dmu.ac.uk\/about-dmu\/news/);
    assert.doesNotMatch(home, /Get email reminders|Plan your visit/);
    const reminders = await readFile(join(site, 'reminders/index.html'), 'utf8');
    assert.doesNotMatch(reminders, /action="\/api\/reminders\/subscribe"/);
    assert.match(reminders, /signup has closed/);
    const descriptions = new Set<string>();
    for (const path of ['', 'about/', 'explore/', 'visit/', 'programme/', 'retrospective/']) {
      const html = await readFile(join(site, path, 'index.html'), 'utf8');
      assert.doesNotMatch(html, /noindex/);
      descriptions.add(html.match(/name="description" content="([^"]+)"/)![1]);
      if (path) assert.doesNotMatch(html, /application\/ld\+json/);
    }
    assert.equal(descriptions.size, 6);
    for (const path of ['my-visit/index.html', '404.html']) {
      assert.match(
        await readFile(join(site, path), 'utf8'),
        /noindex, nofollow/,
      );
    }
    const headers = await readFile(join(site, '_headers'), 'utf8');
    // Verify the actual compiled head, including function serialization and CSP.
    const head = home.split('</head>')[0];
    assert.match(head, /gtag\/js\?id=G-H3WM611LGJ/);
    const analyticsScripts = [
      ...head.matchAll(/<script>([\s\S]*?)<\/script>/g),
    ].map((match) => match[1]);
    assert.equal(analyticsScripts.length, 2);
    const runtime: any = {
      location: {
        origin: 'https://discovery.example.invalid',
        hostname: 'discovery.example.invalid',
        pathname: '/',
      },
      localStorage: { getItem: () => null },
      document: { cookie: '', title: 'Local test' },
      addEventListener() {},
      clearTimeout() {},
      setTimeout() {},
    };
    runtime.window = runtime;
    for (const script of analyticsScripts) {
      assert.ok(
        headers.includes(
          `'sha256-${createHash('sha256').update(script).digest('base64')}'`,
        ),
        'CSP must match the emitted bytes',
      );
      runInNewContext(script, runtime);
    }
    assert.equal(runtime['ga-disable-G-H3WM611LGJ'], true);
    assert.equal(runtime.createchAnalytics.live, false);
    for (const path of [
      'my-visit/index.html',
      'reminders/index.html',
      'privacy/index.html',
      '404.html',
    ]) {
      const html = await readFile(join(site, path), 'utf8');
      assert.doesNotMatch(html, /googletagmanager\.com\/gtag\/js/);
    }
    for (const path of ['participant/index.html', 'organiser/index.html']) {
      assert.equal(
        existsSync(join(site, path)),
        false,
        'Private workspaces are excluded from the public build.',
      );
    }
    for (const rule of headers
      .split('\n\n')
      .filter((rule) => /^\/(participant|organiser)\//.test(rule))) {
      assert.doesNotMatch(rule, /google-analytics|googletagmanager/);
    }
    assert.match(
      headers,
      /\/participant\/\*[\s\S]*X-Robots-Tag: noindex, nofollow/,
    );
    assert.match(
      headers,
      /\/organiser\/\*[\s\S]*X-Robots-Tag: noindex, nofollow/,
    );
    assert.match(headers, /frame-src https:\/\/www.instagram.com/);
    assert.doesNotMatch(headers.split('/participant/*')[1].split('/organiser/*')[0], /frame-src/);
    const robots = await readFile(join(site, 'robots.txt'), 'utf8');
    assert.match(
      robots,
      /Allow: \/\nSitemap: https:\/\/discovery\.example\.invalid\/sitemap.xml/,
    );
    const sitemap = await readFile(join(site, 'sitemap.xml'), 'utf8');
    for (const path of ['about', 'explore', 'visit', 'programme', 'sharing', 'retrospective'])
      assert.ok(sitemap.includes(`https://discovery.example.invalid/${path}/`));
    assert.doesNotMatch(
      sitemap,
      /my-visit|participant|organiser|404|localhost/,
    );
    assert.deepEqual(structured.image, [
      'https://discovery.example.invalid/sharing/preview.png',
    ]);
    const banner = await readFile(
      join(site, 'sharing/preview.png'),
    );
    const image = await sharp(banner).metadata();
    assert.equal(image.format, 'png');
    assert.ok(
      banner.length < 300_000,
      'The social banner must stay small for preview fetches.',
    );
    assert.equal(image.exif, undefined);
    assert.equal(image.width, 1200);
    assert.equal(image.height, 630);
  },
);
