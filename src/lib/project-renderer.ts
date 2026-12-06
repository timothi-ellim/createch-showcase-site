import { mediaLicenceMarkup } from './media-licence.ts';
import { arrowIconMarkup } from './arrow-icon.ts';
import type { PublicProject } from './content-schema.ts';
import { responsiveMedia } from './responsive-media.ts';
import { hoursLabel } from './presence.ts';

// The static page and authenticated preview use this same escaped renderer.
export const escapeHtml = (value: unknown): string =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );
function publicLink(value: string): string {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password
      ? escapeHtml(u.href)
      : '#';
  } catch {
    return '#';
  }
}
export function renderProjectBody(
  project: PublicProject,
  options: {
    synthetic?: boolean;
    archived?: boolean;
    privatePreview?: boolean;
    related?: PublicProject[];
    mediaUrls?: ReadonlyMap<string, string>;
    eventDateLabel?: string;
    qrPath?: string;
    canonicalUrl?: string;
    informationSheetPath?: string;
    shareHref?: string;
  } = {},
): string {
  const e = escapeHtml;
  const section = (title: string, body: string) =>
    `<section><h2>${e(title)}</h2>${body}</section>`;
  const prose = (text: string) =>
    text
      .split(/\n\s*\n/)
      .map((paragraph) => `<p class="preserve-lines">${e(paragraph)}</p>`)
      .join('');
  const media = (item: NonNullable<PublicProject['media']>, main = false) => {
    const override = options.mediaUrls?.get(item.src);
    const src = override?.startsWith('blob:')
      ? override
      : /^\/media\/[a-f0-9]{64}\.(png|jpg|webp)$/.test(item.src) &&
          !options.privatePreview
        ? item.src
        : '';
    return `<figure class="project-figure"><div class="project-media ${e(project.theme)}">${src ? `<img src="${e(src)}" ${src.startsWith('/media/') ? `srcset="${e(responsiveMedia(src))}" sizes="(max-width: 1023px) 100vw, 65vw"` : ''} alt="${e(item.alt)}" width="960" height="640" loading="${main ? 'eager' : 'lazy'}" ${main ? 'fetchpriority="high"' : ''} />` : '<p>Image unavailable in this preview.</p>'}</div><figcaption>${e(item.credit)}${mediaLicenceMarkup(item.src)}</figcaption>${main && !options.privatePreview ? `<button hidden class="text-link artwork-expand" data-open-artwork="${e(project.id)}">View full artwork ⤢</button>` : ''}</figure>`;
  };
  const mainImage = project.media
    ? media(project.media, true)
    : `<figure class="project-figure"><div class="project-media ${e(project.theme)}"><span class="placeholder-symbol" aria-hidden="true">◉</span><span class="placeholder-caption">Project image not supplied</span></div></figure>`;
  const facts = [
    [
      'Encounter',
      (project.encounters.join(' · ') || 'Not confirmed') +
        (options.synthetic ? ' (example)' : ''),
    ],
    ['Location', project.room ?? 'Not confirmed'],
    [
      'Duration & timing',
      (project.duration ?? 'Not confirmed') +
        (project.schedule ? ` · ${project.schedule}` : ''),
    ],
    [
      'Access & sensory information',
      project.accessNotes ??
        (options.archived ? 'Not supplied in the event record.' : 'Not yet supplied. Please check visit information before travelling.'),
    ],
  ];
  const reading = `${project.visitorAction ? section('What you’ll do', prose(project.visitorAction)) : ''}
    ${section(options.synthetic ? 'About this sample' : 'About the project', prose(project.description))}
    ${project.processNote ? section('Behind the work', prose(project.processNote)) : ''}
    ${project.processMedia.length ? section('Process gallery', `<div class="process-gallery">${project.processMedia.map((item) => media(item)).join('')}</div>`) : ''}
    ${project.videoUrl ? section('Watch more', `<a class="text-link" href="${publicLink(project.videoUrl)}" rel="noopener noreferrer">Watch the project video ${arrowIconMarkup}</a><p class="small">Opens the contributor’s chosen video website. Playback starts there.</p>`) : ''}
    ${project.links.length ? section('From the contributor', `<ul class="artist-links">${project.links.map((link) => `<li><a href="${publicLink(link.url)}" rel="noopener noreferrer">${e(link.label)} ${arrowIconMarkup}</a></li>`).join('')}</ul>`) : ''}
    ${options.related?.length ? section('Keep exploring', `<p>Related works selected for this project.</p><ul class="artist-links">${options.related.map((item) => `<li><a href="/projects/${e(item.slug)}/">${e(item.title)} ${arrowIconMarkup}</a></li>`).join('')}</ul>`) : ''}`;
  const actions = !options.privatePreview
    ? `<div class="detail-actions"><button hidden class="button lime" data-save="${e(project.id)}" data-title="${e(project.title)}" aria-pressed="false" aria-label="Save ${e(project.title)} to my visit">Save to my visit</button>
       ${options.shareHref === '#share-project-heading' ? '<a class="button secondary" href="#share-project-heading" data-share-shortcut>Share this project</a>' : ''}<button hidden class="button secondary" data-copy-link ${options.canonicalUrl ? `data-canonical-url="${e(options.canonicalUrl)}"` : ''}>Copy project link</button>${options.qrPath ? `<a class="button secondary" href="${e(options.qrPath)}" data-open-qr>QR code</a>` : ''}</div>
       ${options.informationSheetPath ? `<p class="project-print-sheet"><a class="button secondary" href="${e(options.informationSheetPath)}" download>Download A4 information sheet</a><br /><span class="small">PDF · A4 portrait · Print at 100% / Actual size</span></p>` : ''}
       <p class="small">Your shortlist stays in this browser. Saving is not a booking.</p>
       <div data-copy-fallback hidden><label for="project-url">Copy this project address</label><input id="project-url" type="url" readonly /><p class="small">Select the address and use your browser’s copy command.</p></div>
       <noscript><p>To share, copy the address from your browser. Enable JavaScript to save a shortlist.</p></noscript>`
    : '<p class="notice">Private preview. This version is not live.</p>';
  return `<div class="detail-grid" data-project-body><div class="detail-identity">
    ${options.synthetic ? '<p class="fixture-label">Synthetic fixture · Not an announced work</p>' : ''}
    <p class="theme-label ${e(project.theme)}">Code becomes ${e(project.theme)}</p>
    <h1>${e(project.title)}</h1><p class="maker">${e(project.maker)}</p>${project.invitation ? `<p class="lead">${e(project.invitation)}</p>` : ''}
    ${mainImage}${actions}</div>
    <aside class="reading-panel"><p class="eyebrow">${options.archived ? "Exhibition archive" : "Plan an encounter"}</p><h2>At a glance</h2>
    ${project.invigilationWindows?.length ? `<section class="artist-hours"><h3>${options.archived ? "Archived booth hours" : "Meet the artist at their installation"}</h3><p class="small">Planned booth availability${options.eventDateLabel ? ` · ${e(options.eventDateLabel)}` : ''} · UK time</p><p class="artist-hours-ranges">${e(hoursLabel(project.invigilationWindows))}</p><p class="small">${options.archived ? "These were the planned hours for the completed showcase, not current availability." : "Outside these times, the artist may be taking a break or exploring the showcase. These planned times may change."}</p></section>` : ''}
    <dl class="detail-facts">${facts.map(([label, value]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>
    ${options.privatePreview ? `<a class="text-link" href="/participants/">Participant help ${arrowIconMarkup}</a>` : `<a class="text-link" href="/visit/">Visit information ${arrowIconMarkup}</a>`}</aside><div class="detail-reading">${reading}</div></div>`;
}
