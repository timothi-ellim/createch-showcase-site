import type { PublicProject } from './content-schema';

export const spotlightSeconds = 18;

// Emphasis only: retain the exact approved wording and add no project claims.
export function programmeEmphasis(text: string) {
  const phrases =
    /\b(mixed reality|artificial intelligence|digital fashion|cooperative play|interactive storytelling|virtual theatre|theatrical performances|Second Life|sarcasm|bullying|persistence|metaverse|immersive|interactive|cyborg|collage|haptic|ritual|theatre|gaming|sound|touch|XR|AI)\b/gi;
  const parts: { text: string; highlighted: boolean }[] = [];
  let start = 0;
  let count = 0;
  for (const match of text.matchAll(phrases)) {
    if (count++ === 3) break;
    parts.push({ text: text.slice(start, match.index), highlighted: false });
    parts.push({ text: match[0], highlighted: true });
    start = match.index! + match[0].length;
  }
  parts.push({ text: text.slice(start), highlighted: false });
  return parts;
}
export function programmeGroups(projects: PublicProject[], size = 3) {
  return Array.from({ length: Math.ceil(projects.length / size) }, (_, i) =>
    projects.slice(i * size, (i + 1) * size),
  );
}
