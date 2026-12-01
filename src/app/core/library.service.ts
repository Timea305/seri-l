import { Injectable, inject, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { Show, TrackedShow, withEpisodes } from './progress';
import { TvmazeService } from './tvmaze.service';

const KEY = 'shows';

/** The user's own shows, stored only on the device. */
@Injectable({ providedIn: 'root' })
export class LibraryService {
  private readonly api = inject(TvmazeService);
  readonly shows = signal<TrackedShow[]>([]);
  readonly loaded = signal(false);
  readonly saveFailed = signal(false);
  private readonly ready = this.load();

  constructor() {
    void this.refreshAll();
  }

  find(id: number) {
    return this.shows().find((s) => s.id === id);
  }

  async add(show: Show): Promise<void> {
    await this.ready;
    const episodes = await this.api.episodes(show.id);
    if (this.find(show.id)) return;
    this.shows.update((list) => [
      ...list,
      { ...show, episodes, status: 'chcem', favourite: false, rating: 0, note: '', watched: [] },
    ]);
    await this.save();
  }

  async update(id: number, change: (show: TrackedShow) => TrackedShow): Promise<void> {
    await this.ready;
    this.shows.update((list) => list.map((s) => (s.id === id ? change(s) : s)));
    await this.save();
  }

  async remove(id: number): Promise<void> {
    await this.ready;
    this.shows.update((list) => list.filter((s) => s.id !== id));
    await this.save();
  }

  /** Fetches newly announced episodes. Keeps the old list if offline. */
  async refresh(id: number): Promise<void> {
    await this.ready;
    if (!this.find(id)) return;
    try {
      const episodes = await this.api.episodes(id);
      await this.update(id, (s) => withEpisodes(s, episodes));
    } catch {
      // offline: the stored episodes stay
    }
  }

  /** On app start, so that new episodes show up in the lists. */
  private async refreshAll(): Promise<void> {
    await this.ready;
    for (const { id } of this.shows()) await this.refresh(id);
  }

  private async load(): Promise<void> {
    try {
      const { value } = await Preferences.get({ key: KEY });
      const parsed: unknown = JSON.parse(value ?? '[]');
      if (Array.isArray(parsed)) this.shows.set(parsed as TrackedShow[]);
    } catch {
      // unreadable data: start empty
    }
    this.loaded.set(true);
  }

  private async save(): Promise<void> {
    try {
      await Preferences.set({ key: KEY, value: JSON.stringify(this.shows()) });
      this.saveFailed.set(false);
    } catch {
      this.saveFailed.set(true);
    }
  }
}
