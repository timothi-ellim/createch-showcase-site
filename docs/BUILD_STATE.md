# Build state

## Redesigned retrospective verified live — 7 December 2026

Published the reviewed photographic retrospective under the user's explicit approval.
Release 45 is Verified live / Last verified release in the organiser UI.
Source: 4ebb8376a0e21ec348ffc61786db3a4617a1ca54.
Release: 8423d117-441c-48d7-9984-b1acd7ded1eb.
Manifest: 2ed09fa9a25420bc8df331cfa255664b594c291822b558cff0a0e5fa3e92a3a2.
Job: d298063b-747d-43c3-a5ae-9faf8d4262db.
Successful GitHub run: https://github.com/timothi-ellim/createch-showcase-site/actions/runs/47827127910 (2m24s).
Exact manifest comparison against Release 44 changed only releaseId/sourceCommit;
all 12 approved projects, event, policies, hours and exclusions remain unchanged.
The user renewed the expired organiser browser session; the existing workflow was
manually dispatched with the approved job ID using gh workflow run portal-worker.yml.
No credential, permission or service configuration changes were made.

Live verification: Node HTTP assertions passed for retrospective and homepage (200),
all five article photos (200 image responses), new title, story/coverage anchors,
43-attendee and 12-project figures, both reel URLs, and absence of noindex/preview.
Content revision remains 15b3bcd923b835d7741fbebb4e500085d8c4cb193bf279a56271fcad976f3b4c.
The first verifier counted footer images too; scoping the check to the retrospective
article corrected the test and confirmed five photos. Chrome reload and screenshot
confirmed the new photographic opening on the canonical live URL. No new playback,
mobile, screen-reader or accessibility claim beyond the prior preview checks.
Case-study package unchanged. Next: no remaining publication task for this batch.


## Photographic retrospective redesign preview — 7 December 2026

Implemented the user's accepted recommendations in the existing public-source
worktree and mirrored the scoped change into the private workspace. Changed only
src/pages/retrospective.astro and src/layouts/Layout.astro, plus this build record.
The page opens with “The work sparked conversation”, compact shared date/venue,
the approved group photograph and a smaller installation image. Phone layouts
place the group photograph directly after the headline. Five existing DMU photos
are interleaved across Encounter / Explore / Exchange sections with original
source credits. Attendance remains 43 total, with twelve projects as supporting
facts. “Explore the day” and “Watch the films” link to the story and coverage.
The self-linking archive notice is suppressed only on /retrospective/; generic
living-intro animation is also excluded there in the production-source layout.
Existing global pause/reduced-motion infrastructure and the Instagram embeds remain.
No new dependencies, generated photos, participant edits or case-study changes.

Validation in the public-source worktree using bundled Node 24.22.1:
- `node node_modules/astro/bin/astro.mjs check`: 263 files; zero errors/warnings/hints.
- `astro build --mode exhibition-preview` using the retained approved-public
  snapshot: 42 pages, passed. Final CSS follow-up rebuilt successfully.
- `node --test tests/editorial/discovery.test.ts`: 3 passed, including a synthetic
  production-mode build verifying metadata, analytics CSP and indexability.
- CUA in-app browser actual viewport readback at 320/390/768/1440: no horizontal
  overflow; headline/group photograph inspected at desktop and 390px. All five
  images loaded when brought into view, the virtual-world image remained within
  its native width, and both opening links reached the correct anchors via Enter.
  Pause/resume controls worked. No new automated accessibility, screen-reader,
  real-device, zoom or Instagram-playback claim for this batch.
- `git diff --check`: passed.

Preview: http://127.0.0.1:4189/retrospective/ (loopback, labelled noindex preview).
Server uses the existing public-only preview script and production CSP. This preview
uses the retained October approved snapshot for surrounding project pages, not a
fresh Release 44 export; final publication must retain the current live manifest.
Live release remains 44, source b663d68; no new production deployment or push.
Next: user review and explicit publication instruction for this redesigned batch.


## Homepage and retrospective verified live — 6 December 2026

Published https://createch-showcase.pages.dev/ and /retrospective/ under the user's
explicit approval. Release 44 is `Verified live · Last verified release` in the
organiser UI. Approved application source: b663d68e87de0744d6f4e25ed611603f79ce6669.
Manifest: 874698d0a8d2d6c44635fb0bd90a376884bd03eab1cde802427a778e0423afdd.
Release: a78321b2-281c-4292-bed4-4d4336af7fc4.
Publication job: 4e417195-bd40-420e-8b13-dbc30c78cf7f.
Successful GitHub run: https://github.com/timothi-ellim/createch-showcase-site/actions/runs/47714529010
Canonical content revision: 15b3bcd923b835d7741fbebb4e500085d8c4cb193bf279a56271fcad976f3b4c.

The existing release worker verified candidate, immutable deployment and canonical
file bytes before recording the live receipt. Release 44 preserves the complete
already-approved Release 43 content (including its newer approved Social XR revision);
only releaseId and application source differ between those manifests. Twelve
projects, approved media, hours, event facts and exclusions were retained.

Live validation after deployment:
- Direct Node HTTP assertions passed for home, retrospective, programme, event
  details, reminders, sitemap and content-revision (all 200).
- Home and retrospective have canonical public URLs, no local-preview/noindex
  markers, ended-event text, the 43-attendee total, DMU attribution and both reels.
- All five gallery image assets returned image responses; Chrome rendered/decoded
  all five and the homepage group photo. Both Instagram frames rendered the public
  LCB Depot posts and Play controls within the live page; playback not claimed.
- Public CSP allows the Instagram frames, the retrospective is in the sitemap,
  and reminder signup is closed with no rendered form. Parent-page console errors
  were empty in the observed live browser session.
- Desktop live page had no horizontal overflow. An attempted browser viewport
  override did not affect the observed tab (still 1707px); no new live mobile claim.
  The earlier local 320/390/768/1440 responsive checks remain the narrow-layout evidence.
- Existing case-study ZIP SHA-256 remains
  9737149a571d6a61a86fc3eed4dfbc40ed0e757bed0420eb5d8c512265934d30.
  No case-study package files were edited.

Recovery retained the existing approval and security gates. Automatic dispatch
was unavailable, so the exact queued job was started using GitHub workflow_dispatch.
First run 47714241095 failed candidate verification because the existing Cloudflare
verifier service token had expired. Refreshed that token for its existing 720-hour
period, with the same client identity, secret, duration and application associations;
new expiry 5 January 2027 at 23:09 UTC. No permissions or Access policies were expanded.
The same release was retried through the organiser UI, then manually dispatched.
The general automatic-dispatch credential was not changed; future dispatch repair
is a separate maintenance task. Publication itself is complete.

Evidence in the private workspace: .build-candidates/retrospective-20261206/evidence/live-http.json.
No remaining publication task for this batch. Source changes and 24 focused tests
are recorded in the preparation milestone below; final follow-up is documentation only.


## Showcase retrospective release prepared — 6 December 2026

Explicit organiser approval received to publish the completed-event homepage and
retrospective. Prepared against production source 613a27f, preserving the live
Analytics consent, sharing pack, project sharing shortcut and release approval gates.
The release changes archive copy/navigation/metadata, closes reminder signup UI,
adds `/retrospective/`, five organiser-approved DMU News images with linked source
attribution, and two public Instagram embeds. The parent CSP permits Instagram
frames on public pages while retaining the private workspace policy.

Changed areas: homepage, retrospective components/data/assets, shared layout and
navigation, programme/event detail and saved-project pages, discovery/sitemap,
project historical labels and focused discovery tests. The reviewed homepage
includes ProgrammeHeroMotion and its decorative asset/style. No participant record,
private logistics, credentials, dependency or case-study package changes.

Validation in isolated release checkout with bundled Node 24.22.1:
- `node node_modules/astro/bin/astro.mjs check`: 263 files, zero errors/warnings/hints.
  First attempt overlapped the production test build and hit Windows Vite EPERM;
  the sequential rerun passed.
- `node --test tests/editorial/discovery.test.ts tests/editorial/project-reading.test.ts tests/editorial/home-interactions.test.ts tests/editorial/motion-preferences.test.ts`: 15 passed, including production build with synthetic .invalid origin.
- `node --test tests/editorial/google-analytics.test.ts tests/editorial/sharing-pack.test.ts`: 9 passed.
- Dependency installation retained the existing lockfile; the system npm shim
  emitted Node 22.12 engine warnings, so all checks/builds used bundled Node 24.

Deployment pending: register tested source and approve the exact manifest through
the organiser UI, then require candidate and canonical verification. Release 42 is
the last verified receipt; Release 43 is already queued with a newer approved Social
XR revision. Preserve that already-approved revision when preparing this release.


## Approved sharing release prepared — 12 October 2026

The user approved publication of the search titles, sharing buttons and sharing
pack, plus sitemap submission, indexing requests and search/social checks. Merged
the reviewed sharing source with the live Analytics commit b46b503. The diff from
that live source contains only the approved sharing batch and its verification
helpers; Analytics consent, participant records, dependencies and poster remain
unchanged. The HTTP audit now reports only what it actually checks instead of
embedding an obsolete Search Console status.

Validation: Astro check, 226 files, zero errors/warnings/hints. The focused command
`node --test tests/editorial/discovery.test.ts tests/editorial/project-reading.test.ts
tests/editorial/sharing-pack.test.ts tests/editorial/google-analytics.test.ts`
passed 16/16, including a production-mode build at a reserved .invalid origin.
An initial overlapping Astro check/build hit a Windows Vite cache rename EPERM;
the sequential rerun passed. No dependency changes were needed.
`node scripts/preview-sharing.mjs --snapshot <approved snapshot> --build-only`
built 40 pages; `python scripts/verify-sharing-preview.py` checked 41 noindex HTML
pages including the local review page, all 12 participant body/metadata comparisons,
eight ZIP entries and exact project CSV values against freshly captured Release 33.
Only the new organiser sharing shortcut is excluded from participant-body comparison.
Chrome displayed merged home sharing and consent controls and no console errors.

Release 33 is still live; no publication has occurred for this batch yet. Read-only
baseline capture confirms 12 approved projects, event version 5, no active jobs and
unchanged content revision 48f769f9e40232472e07d4c9765603fdb26752159b7b759ec4531816db3ca5dc.
The organiser login is awaiting the user; publication approval is already recorded.
Next: register reviewed source, prepare/compare exact release manifest, publish,
then submit sitemap/indexing requests and record real platform results.

## Opt-in Analytics — implemented and checked, 12 October 2026

The user chose Search Console verification plus opt-in visitor statistics, using
Arts & Entertainment and an organising team of 1–10 employees. Created GA4 property
558646839 and web stream 16115171280 under the existing Analytics account. Public
measurement ID: G-H3WM611LGJ. Enhanced measurement is off; no ad links were added.

Implementation is isolated in .portal-test/analytics-verification, based on live
source af255636640bd847996a893537fbf75cd9fd2079. The separate discovery/sharing batch
remains local and is excluded. Changes: Analytics consent runtime and tag helpers,
AnalyticsChoice component/client script, shared layout, public-route CSP, privacy
page, focused consent tests, compiled-output discovery assertions and a public-page
comparison helper. Dependencies and participant source content are unchanged.

The production head retains Google's standard snippet after a fail-closed consent
bootstrap. Google's documented ga-disable flag prevents measurement before consent;
ad consent stays denied. Only selected public guide routes load the tag. Query
strings, fragments and referrers are excluded from measured page locations. Private
workspaces, reminder forms, shortlist and preview routes omit the loader. The
privacy page explains that loading Google's verification script still connects the
browser to Google before consent. Choice lasts 180 days; GA cookies at most 90 days.
Withdrawal, cross-tab changes, expiry and Back/Forward restoration are handled.

Actual validation: eight consent unit tests and three discovery tests pass (11/11),
including a real production-mode build at a reserved .invalid test origin. Emitted
inline bytes match CSP hashes and execute in a VM; no unsafe-inline/eval is added.
Final Astro check: 218 files, zero errors, warnings or hints. Approved-public exhibition-preview build: 39 pages.
verify-analytics-preview.py compares all 12 participant bodies byte-for-byte and
all description metadata with saved Release 32 HTML; revision unchanged at
48f769f9e40232472e07d4c9765603fdb26752159b7b759ec4531816db3ca5dc.

Chrome checks exercised decline, keyboard opt-in, saved choice across reload,
withdrawal and settings reopening. At 390px the two buttons are 48px tall and no
horizontal overflow was observed; reopening now scrolls the heading below the
sticky header. Preview has zero Google loader elements and no console errors.
No live Analytics request/receipt, screen-reader speech, zoom, reduced-motion or
JavaScript-disabled browser test is claimed. Static no-JS navigation is retained.
Evidence is under docs/evidence/analytics-verification in the main workspace.
Local preview: http://127.0.0.1:4343/ (privacy: /privacy/).

The user completed organiser sign-in/MFA again. Live baseline is Release 32 with
12 projects, event version 5 and no active jobs. Next: commit reviewed source,
prepare a source-only release with an exact manifest comparison, run the normal
publisher, validate live consent and complete Search Console verification.

## Hours and QR rollout — 4 October 2026, validated for authorised deployment

The organiser explicitly requested publishing the hours and QR tools before the
5 October participant update email. Scoped source preserves release 16's event
and 12 exact approved profiles; Savannah remains excluded. First v2 release has
no attendance decisions. Participants will submit their own hours for review.

Fresh clean-checkout checks: npm ci completed (six existing audit findings;
no automatic dependency upgrades); Astro check 149 files, zero diagnostics;
portal SQL 37/37, editorial 42/42, workspace browser 31/31, participant sign-in
6/6, unit 2/2 and focused public QR/all-route axe tests 6/6 passed. The SQL
rehearsal specifically applies hours migrations after the already hosted
publication-settings/organiser-text migrations and verifies their protections.
An initial parallel check encountered a Windows Vite rename lock; the isolated
rerun passed. A wrapper dropped the requested browser grep option; that broader
run was stopped after encountering known stale navigation assertions, then the
six intended checks ran directly and passed. The historical full-suite backlog
is not claimed green. Physical camera/print and screen-reader checks remain open.

The guarded preview generated 12 A6 cards (105.16 × 148.17 mm), 24 QR images,
individual PDFs, card previews and bulk packs from unchanged approved profiles.
All twelve PDF pages rendered and were inspected; no clipped titles. Workspace
artifact verification passed: 16 HTML pages, 27 files, no project data bundled.
Private editorial backup and function definitions were saved outside the repo;
no active queued/running job was observed. Worker scheduling is temporarily
paused for the compatible migration/source rollout. Next: apply additive
migrations, deploy workspace, register/approve the v2 release through organiser
MFA UI, verify canonical assets, resume processing, then schedule the email.
