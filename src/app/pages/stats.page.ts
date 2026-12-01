import { Component, computed, inject } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { LibraryService } from '../core/library.service';
import { statistics } from '../core/progress';

@Component({
  selector: 'app-stats',
  imports: [IonContent, IonHeader, IonTitle, IonToolbar],
  styleUrl: './stats.page.scss',
  template: `
    <ion-header><ion-toolbar><ion-title>Štatistiky</ion-title></ion-toolbar></ion-header>
    <ion-content>
      @if (library.loaded()) {
        <div class="wrap">
          <section class="card hero-card">
            <span>Čas pri seriáloch</span>
            <strong data-stat="time">{{ stats().time }}</strong>
          </section>
          <div class="tiles">
            <section class="card"><strong data-stat="episodes">{{ stats().episodes }}</strong><span>Pozreté časti</span></section>
            <section class="card"><strong data-stat="shows">{{ stats().shows }}</strong><span>Seriály spolu</span></section>
            <section class="card wide">
              <strong><span data-stat="rating">{{ stats().rating }}</span> <em aria-hidden="true">★</em></strong>
              <span>Priemerné hodnotenie</span>
            </section>
          </div>
          <section class="card">
            <h2>Podľa stavu</h2>
            @for (bar of bars(); track bar.key) {
              <div class="row"><span>{{ bar.label }}</span><b [attr.data-stat]="bar.key">{{ bar.value }}</b></div>
              <div class="track" aria-hidden="true"><div class="fill" [style.width.%]="bar.percent"></div></div>
            }
          </section>
        </div>
      }
    </ion-content>
  `,
})
export class StatsPage {
  readonly library = inject(LibraryService);
  readonly stats = computed(() => statistics(this.library.shows()));
  readonly bars = computed(() => {
    const s = this.stats();
    return [
      { key: 'watching', label: 'Pozerám', value: s.watching },
      { key: 'planned', label: 'Chcem pozrieť', value: s.planned },
      { key: 'finished', label: 'Dopozerané', value: s.finished },
    ].map((bar) => ({ ...bar, percent: s.shows ? (bar.value / s.shows) * 100 : 0 }));
  });
}
