import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButton, IonContent, IonHeader, IonItem, IonLabel, IonList, IonSearchbar, IonSpinner,
  IonThumbnail, IonTitle, IonToolbar,
} from '@ionic/angular';
import { LibraryService } from '../core/library.service';
import type { Show } from '../core/progress';
import { TvmazeService } from '../core/tvmaze.service';

@Component({
  selector: 'app-search',
  imports: [
    IonButton, IonContent, IonHeader, IonItem, IonLabel, IonList, IonSearchbar, IonSpinner,
    IonThumbnail, IonTitle, IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar><ion-title>Hľadať</ion-title></ion-toolbar>
      <ion-toolbar>
        <ion-searchbar placeholder="Názov seriálu (anglicky)" [debounce]="400" (ionInput)="search($any($event).detail.value)" />
      </ion-toolbar>
    </ion-header>
    <ion-content>
      @if (busy()) { <div class="empty"><ion-spinner /></div> }
      @if (message()) { <div class="empty" role="status">{{ message() }}</div> }
      <ion-list>
        @for (show of results(); track show.id) {
          <ion-item>
            <ion-thumbnail slot="start">
              @if (show.image) { <img [src]="show.image" alt="" /> } @else { <div class="noimg"></div> }
            </ion-thumbnail>
            <ion-label><h2>{{ show.name }}</h2><p>{{ show.year }}</p></ion-label>
            <ion-button slot="end" [disabled]="adding() !== null" (click)="open(show)">
              {{ library.find(show.id) ? 'Otvoriť' : adding() === show.id ? 'Pridávam…' : 'Pridať' }}
            </ion-button>
          </ion-item>
        }
      </ion-list>
      <p class="credit">Údaje o seriáloch: <a href="https://www.tvmaze.com" target="_blank" rel="noopener">TVmaze</a> (CC BY-SA)</p>
    </ion-content>
  `,
})
export class SearchPage {
  private readonly api = inject(TvmazeService);
  private readonly router = inject(Router);
  readonly library = inject(LibraryService);
  readonly results = signal<Show[]>([]);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly adding = signal<number | null>(null);
  private latest = 0;

  async search(text: string | null | undefined): Promise<void> {
    const request = ++this.latest;
    const query = (text ?? '').trim();
    this.message.set('');
    if (!query) {
      this.results.set([]);
      this.busy.set(false);
      return;
    }
    this.busy.set(true);
    try {
      const found = await this.api.search(query);
      if (request !== this.latest) return; // a newer search is running
      this.results.set(found);
      if (!found.length) this.message.set('Nič sa nenašlo.');
    } catch {
      if (request !== this.latest) return;
      this.results.set([]);
      this.message.set('Vyhľadávanie zlyhalo. Skontroluj internet.');
    }
    this.busy.set(false);
  }

  async open(show: Show): Promise<void> {
    this.message.set('');
    this.adding.set(show.id);
    try {
      await this.library.add(show);
      await this.router.navigate(['/tabs/serial', show.id]);
    } catch {
      this.message.set('Seriál sa nepodarilo pridať. Skús to znova.');
    }
    this.adding.set(null);
  }
}
