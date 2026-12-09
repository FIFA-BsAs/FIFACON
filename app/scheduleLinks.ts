import type { Content } from './content';

const slug = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function scheduleEntries(days: Content['days']) {
  const used = new Set<string>();
  return days.flatMap((day, dayIndex) => day.sessions.map((session, activityIndex) => {
    const base = 'actividad-' + (slug(session.title) || 'sin-titulo');
    let id = base;
    for (let occurrence = 2; used.has(id); occurrence++) id = base + '-' + occurrence;
    used.add(id);
    return { id, dayIndex, activityIndex, session };
  }));
}

export function speakerEventId(entries: ReturnType<typeof scheduleEntries>, speaker: Content['speakers'][number]) {
  const title = slug(speaker.talk);
  if (!title) return;
  const matches = entries.filter(({session}) => slug(session.title) === title);
  if (matches.length === 1) return matches[0].id;
  const candidates = matches.length ? matches : entries;
  const byAuthor = candidates.filter(({session}) => session.author && slug(session.author) === slug(speaker.name));
  if (byAuthor.length === 1) return byAuthor[0].id;
}
