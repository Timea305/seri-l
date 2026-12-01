export type Status = 'chcem' | 'pozeram' | 'dopozerane';

export const STATUS_LABELS: Record<Status, string> = {
  chcem: 'Chcem pozrieť',
  pozeram: 'Pozerám',
  dopozerane: 'Dopozerané',
};

export interface Episode {
  id: number;
  season: number;
  number: number;
  name: string;
  airdate: string; // YYYY-MM-DD, empty if unknown
  runtime?: number | null; // minutes
}

export interface Show {
  id: number;
  name: string;
  image: string | null;
  year: string;
  url: string;
}

export interface TrackedShow extends Show {
  status: Status;
  favourite: boolean;
  rating: number; // 0 = not rated
  note: string;
  episodes: Episode[];
  watched: number[]; // episode ids
}

export function today(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const isAired = (e: Episode, day = today()) => e.airdate !== '' && e.airdate <= day;

export function progress(show: TrackedShow, day = today()) {
  const seen = new Set(show.watched);
  const aired = show.episodes.filter((e) => isAired(e, day));
  const next = aired.find((e) => !seen.has(e.id));
  const done = aired.filter((e) => seen.has(e.id)).length;
  return { done, total: aired.length, next };
}

/** The nearest unwatched episode that comes out today or later. */
export function upcoming(show: TrackedShow, day = today()) {
  const seen = new Set(show.watched);
  const episode = show.episodes
    .filter((e) => e.airdate !== '' && e.airdate >= day && !seen.has(e.id))
    .sort((a, b) => a.airdate.localeCompare(b.airdate))[0];
  if (!episode) return undefined;
  const days = Math.round((Date.parse(episode.airdate) - Date.parse(day)) / 86_400_000);
  const when = days === 0 ? 'dnes' : days === 1 ? 'zajtra' : `o ${days} ${days < 5 ? 'dni' : 'dní'}`;
  return { episode, text: `${code(episode)} · ${formatDate(episode.airdate)} (${when})` };
}

export function statistics(shows: TrackedShow[]) {
  let episodes = 0;
  let minutes = 0;
  for (const show of shows) {
    const seen = new Set(show.watched);
    for (const e of show.episodes) {
      if (!seen.has(e.id)) continue;
      episodes++;
      minutes += e.runtime ?? 0;
    }
  }
  const rated = shows.filter((s) => s.rating > 0);
  const count = (status: Status) => shows.filter((s) => s.status === status).length;
  return {
    shows: shows.length,
    watching: count('pozeram'),
    planned: count('chcem'),
    finished: count('dopozerane'),
    episodes,
    time: `${Math.floor(minutes / 60)} h ${minutes % 60} min`,
    rating: rated.length
      ? (rated.reduce((sum, s) => sum + s.rating, 0) / rated.length).toFixed(1).replace('.', ',')
      : '–',
  };
}

export const formatDate = (airdate: string) => airdate.split('-').reverse().join('.');

/** Marks or unmarks episodes and moves the status along with it. */
export function setWatched(show: TrackedShow, ids: number[], value: boolean, day = today()): TrackedShow {
  const seen = new Set(show.watched);
  for (const id of ids) {
    if (value) seen.add(id);
    else seen.delete(id);
  }
  const updated = { ...show, watched: [...seen] };
  const p = progress(updated, day);
  const status: Status =
    p.total > 0 && p.done === p.total ? 'dopozerane' : seen.size > 0 ? 'pozeram' : 'chcem';
  return { ...updated, status };
}

/** Takes a fresh episode list; a finished show with a new episode is being watched again. */
export function withEpisodes(show: TrackedShow, episodes: Episode[], day = today()): TrackedShow {
  const updated = { ...show, episodes };
  const reopened = show.status === 'dopozerane' && show.watched.length > 0 && !!progress(updated, day).next;
  return reopened ? { ...updated, status: 'pozeram' } : updated;
}

/** Manual status change. "Dopozerané" also marks every aired episode as watched. */
export function withStatus(show: TrackedShow, status: Status, day = today()): TrackedShow {
  if (status !== 'dopozerane') return { ...show, status };
  const aired = show.episodes.filter((e) => isAired(e, day)).map((e) => e.id);
  return { ...show, status, watched: [...new Set([...show.watched, ...aired])] };
}

export const code = (e: Episode) =>
  `S${String(e.season).padStart(2, '0')}E${String(e.number).padStart(2, '0')}`;
