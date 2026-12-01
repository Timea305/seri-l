import { Injectable } from '@angular/core';
import type { Episode, Show } from './progress';

const API = 'https://api.tvmaze.com';

interface ApiShow {
  id: number;
  name: string;
  url: string;
  premiered: string | null;
  image: { medium: string } | null;
}

interface ApiEpisode {
  id: number;
  season: number;
  number: number | null;
  name: string;
  airdate: string | null;
  runtime: number | null;
}

/** TV show data from TVmaze (free, no API key, CC BY-SA). */
@Injectable({ providedIn: 'root' })
export class TvmazeService {
  async search(query: string): Promise<Show[]> {
    const found = await this.get<{ show: ApiShow }[]>(`/search/shows?q=${encodeURIComponent(query)}`);
    return found.map(({ show }) => ({
      id: show.id,
      name: show.name,
      url: show.url,
      year: show.premiered?.slice(0, 4) ?? '',
      image: show.image?.medium ?? null,
    }));
  }

  async episodes(showId: number): Promise<Episode[]> {
    const list = await this.get<ApiEpisode[]>(`/shows/${showId}/episodes`);
    return list
      .filter((e) => e.number !== null)
      .map((e) => ({ id: e.id, season: e.season, number: e.number!, name: e.name, airdate: e.airdate ?? '', runtime: e.runtime ?? null }));
  }

  private async get<T>(path: string): Promise<T> {
    const response = await fetch(API + path);
    if (!response.ok) throw new Error(`TVmaze ${response.status}`);
    return (await response.json()) as T;
  }
}
