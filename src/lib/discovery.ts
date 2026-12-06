import type { PublicSnapshot, PublicProject } from './content-schema.ts';
import { zonedInstant } from './event-time.ts';
import { retrospective } from '../data/retrospective.ts';
import { eventLinks } from '../data/event-links.ts';

type Event = PublicSnapshot['event'];
export const socialImagePath = (slug?: string) =>
  slug
    ? `/social/projects/${slug}.png`
    : '/sharing/preview.png';

export function searchTitle(event: Event, path: string, title?: string, projectSlug?: string) {
  // Participant titles retain their existing, verbatim metadata treatment.
  if (projectSlug) return `${title} | ${event.series}`;
  const titles: Record<string, string> = {
    '/': `${event.series} | Art & Technology in ${event.venue.city}`,
    '/explore/': `Art & Creative Technology Projects | ${event.series}`,
    '/visit/': `Visit ${event.venue.name}, ${event.venue.city} | ${event.series}`,
    '/about/': `About the Exhibition | ${event.series}`,
    '/programme/': `Booth Hours & Programme | ${event.series}`,
    '/poster/': `Event Poster | ${event.series}`,
    '/sharing/': `Share the Showcase | ${event.series}`,
  };
  return titles[path] ?? (title ? `${title} | ${event.series}` : `${event.title} | ${event.series}`);
}

export function eventParagraphs(event: Event): string[] {
  return event.description?.split(/\n\s*\n/).filter(Boolean) ?? [];
}
export function eventIntroduction(event: Event): string {
  return (
    event.description?.match(/^.*?[.!?](?:\s|$)/)?.[0].trim() ??
    'A meeting point for creative technology, art, design and research.'
  );
}
export function eventSummary(event: Event): string {
  if (retrospective.completed) return `Looking back at ${event.series}, held on ${event.dateLabel} at ${event.venue.name}, ${event.venue.city}: ${retrospective.attendees} attendees and a day of creative and intellectual exchange.`;
  return `${event.shortDescription ?? eventIntroduction(event)} ${event.dateLabel}, ${event.startTime}–${event.endTime} (UK time).`;
}
export function pageDescription(event: Event, path: string): string {
  if (retrospective.completed) {
    const archive: Record<string, string> = {
      '/explore/': `Explore the project archive from ${event.series}, held at ${event.venue.name}, ${event.venue.city}.`,
      '/visit/': `Historical event details for ${event.series}, held on ${event.dateLabel} at ${event.venue.name}, ${event.venue.city}. The showcase has concluded.`,
      '/programme/': `The archived programme from ${event.series}. All timings refer to the completed event.`,
      '/my-visit/': `Your saved projects from the ${event.series} archive, stored in this browser.`,
    };
    if (archive[path]) return archive[path];
  }
  const descriptions: Record<string, string> = {
    '/explore/': `Explore the projects and researchers taking part in ${event.series} at ${event.venue.name}, ${event.venue.city}. Find work to save for your visit.`,
    '/about/': `About ${event.series}: ${event.shortDescription ?? eventIntroduction(event)}`,
    '/visit/': `Plan your visit to ${event.series}: ${event.dateLabel}, ${event.startTime}–${event.endTime} (UK time), ${event.venue.name}, ${event.venue.streetAddress}, ${event.venue.city}, ${event.venue.postalCode}.`,
    '/programme/': `See the current programme and confirmed project information for ${event.series}, ${event.dateLabel} at ${event.venue.name}, ${event.venue.city}.`,
    '/my-visit/': `Your saved ${event.series} projects, stored in this browser to help plan your visit.`,
    '/participants/': `Participant help for ${event.series}: access your invited workspace and prepare your project page for review.`,
    '/404/':
      'This page is unavailable. Browse the showcase to find a current project.',
  };
  return descriptions[path] ?? eventSummary(event);
}
export function eventDateTime(event: Event, time: string): string {
  const instant = zonedInstant(event.date, time, event.timeZone);
  const offsetMinutes = (Date.parse(`${event.date}T${time}:00Z`) - instant) / 60000;
  const abs = Math.abs(offsetMinutes);
  return `${event.date}T${time}:00${offsetMinutes < 0 ? '-' : '+'}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
}
export function eventStructuredData(event: Event) {
  if (!event.publicSiteUrl) return null;
  const url = new URL('/', event.publicSiteUrl).href;
  return {
    '@context': 'https://schema.org',
    '@type': 'ExhibitionEvent',
    '@id': `${url}#event`,
    url,
    sameAs: [eventLinks.canopy.href],
    name: `${event.title} — ${event.series}`,
    description: retrospective.completed ? eventSummary(event) : event.description ?? eventSummary(event),
    startDate: eventDateTime(event, event.startTime),
    endDate: eventDateTime(event, event.endTime),
    // Schema.org has no EventCompleted value. Historical start/end dates are authoritative.
    ...(!retrospective.completed ? { eventStatus: 'https://schema.org/EventScheduled' } : {}),
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    image: [new URL(socialImagePath(), url).href],
    location: {
      '@type': 'Place',
      name: event.venue.name,
      address: {
        '@type': 'PostalAddress',
        streetAddress: event.venue.streetAddress,
        addressLocality: event.venue.city,
        postalCode: event.venue.postalCode,
        addressCountry: 'GB',
      },
    },
  };
}
export function jsonLd(value: unknown): string {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}
export function shareText(event: Event, project?: PublicProject): string {
  return [
    project ? `${project.title} — ${project.maker}` : event.title,
    event.series,
    project ? project.invitation || project.description : event.shortDescription,
    `${event.dateLabel}, ${event.startTime}–${event.endTime} (UK time).`,
    `${event.venue.name}, ${event.venue.streetAddress}, ${event.venue.city}, ${event.venue.postalCode}.`,
  ]
    .filter(Boolean)
    .join('\n');
}
