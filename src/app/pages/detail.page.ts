import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonAccordion, IonAccordionGroup, IonBackButton, IonButton, IonButtons, IonCheckbox,
  IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonSelect, IonSelectOption,
  IonTextarea, IonTitle, IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { heart, heartOutline } from 'ionicons/icons';
import { LibraryService } from '../core/library.service';
import { STATUS_LABELS, Status, TrackedShow, code, formatDate, isAired, progress, setWatched, upcoming, withStatus } from '../core/progress';

@Component({
  selector: 'app-detail',
  imports: [
    IonAccordion, IonAccordionGroup, IonBackButton, IonButton, IonButtons, IonCheckbox,
    IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonSelect, IonSelectOption,
    IonTextarea, IonTitle, IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/moje" text="Späť" /></ion-buttons>
        <ion-title>{{ show()?.name }}</ion-title>
        @if (show(); as s) {
          <ion-buttons slot="end">
            <ion-button aria-label="Obľúbený" [attr.aria-pressed]="s.favourite" (click)="patch({ favourite: !s.favourite })">
              <ion-icon slot="icon-only" [name]="s.favourite ? 'heart' : 'heart-outline'" />
            </ion-button>
          </ion-buttons>
        }
      </ion-toolbar>
    </ion-header>
    <ion-content>
      @if (show(); as s) {
        <div class="ion-padding">
          @if (s.image) { <img class="hero" [src]="s.image" alt="" /> }
          <div class="stars">
            @for (n of [1, 2, 3, 4, 5]; track n) {
              <button type="button" [attr.aria-label]="'Hodnotenie ' + n + ' z 5'"
                      (click)="patch({ rating: s.rating === n ? 0 : n })">{{ n <= s.rating ? '★' : '☆' }}</button>
            }
          </div>
        </div>
        @if (library.saveFailed()) { <div class="empty" role="alert">Zmeny sa nepodarilo uložiť.</div> }
        <ion-list>
          <ion-item>
            <ion-select label="Stav" [value]="s.status" (ionChange)="setStatus($any($event).detail.value)" cancelText="Zrušiť">
              @for (st of statuses; track st) { <ion-select-option [value]="st">{{ labels[st] }}</ion-select-option> }
            </ion-select>
          </ion-item>
          <ion-item>
            <ion-textarea label="Poznámka" labelPlacement="stacked" [autoGrow]="true" [value]="s.note"
                          (ionInput)="patch({ note: $any($event).detail.value ?? '' })" />
          </ion-item>
          @if (soon(); as u) {
            <ion-item>
              <ion-label class="ion-text-wrap"><h2>Nová časť</h2><p>{{ u.text }}</p></ion-label>
            </ion-item>
          }
          @if (stats(); as p) {
            <ion-item>
              <ion-label class="ion-text-wrap">
                <h2>Pozreté {{ p.done }} z {{ p.total }} častí</h2>
                @if (p.next) { <p>Ďalej: {{ code(p.next) }} {{ p.next.name }}</p> }
              </ion-label>
              @if (p.next) { <ion-button slot="end" (click)="mark([p.next.id], true)">Pozreté</ion-button> }
            </ion-item>
          }
        </ion-list>
        <ion-accordion-group>
          @for (season of seasons(); track season.number) {
            <ion-accordion [value]="'' + season.number">
              <ion-item slot="header">
                <ion-label>Séria {{ season.number }}</ion-label>
                <ion-label slot="end">{{ season.done }}/{{ season.aired.length }}</ion-label>
              </ion-item>
              <ion-list slot="content">
                @if (season.aired.length) {
                  <ion-item button (click)="mark(season.aired, season.done < season.aired.length)">
                    <ion-label color="primary">
                      {{ season.done < season.aired.length ? 'Označiť celú sériu' : 'Odznačiť celú sériu' }}
                    </ion-label>
                  </ion-item>
                }
                @for (e of season.episodes; track e.id) {
                  <ion-item>
                    <ion-checkbox justify="space-between" [checked]="e.seen" [disabled]="!e.aired"
                                  (ionChange)="mark([e.id], $any($event).detail.checked)">
                      <div class="ion-text-wrap">{{ e.number }}. {{ e.name }}</div>
                      <small>{{ e.aired ? e.date : e.date ? 'vyjde ' + e.date : 'dátum neznámy' }}</small>
                    </ion-checkbox>
                  </ion-item>
                }
              </ion-list>
            </ion-accordion>
          }
        </ion-accordion-group>
        <div class="ion-padding">
          <ion-button expand="block" fill="outline" color="danger" (click)="remove()">
            {{ confirming() ? 'Naozaj odstrániť? Ťukni znova' : 'Odstrániť seriál' }}
          </ion-button>
        </div>
        <p class="credit"><a [href]="s.url" target="_blank" rel="noopener">Zdroj: TVmaze</a> (CC BY-SA)</p>
      } @else if (library.loaded()) {
        <div class="empty">Tento seriál nemáš pridaný.</div>
      }
    </ion-content>
  `,
})
export class DetailPage {
  readonly id = input.required<string>();
  readonly library = inject(LibraryService);
  private readonly router = inject(Router);
  readonly show = computed(() => this.library.find(Number(this.id())));
  readonly stats = computed(() => {
    const s = this.show();
    return s ? progress(s) : null;
  });
  readonly soon = computed(() => {
    const s = this.show();
    return s ? upcoming(s) : undefined;
  });
  readonly seasons = computed(() => {
    const s = this.show();
    if (!s) return [];
    const seen = new Set(s.watched);
    return [...new Set(s.episodes.map((e) => e.season))].map((number) => {
      const episodes = s.episodes
        .filter((e) => e.season === number)
        .map((e) => ({
          ...e,
          seen: seen.has(e.id),
          aired: isAired(e),
          date: formatDate(e.airdate),
        }));
      const aired = episodes.filter((e) => e.aired).map((e) => e.id);
      return { number, episodes, aired, done: aired.filter((id) => seen.has(id)).length };
    });
  });
  readonly confirming = signal(false);
  readonly labels = STATUS_LABELS;
  readonly statuses: Status[] = ['chcem', 'pozeram', 'dopozerane'];
  readonly code = code;

  constructor() {
    addIcons({ heart, 'heart-outline': heartOutline });
  }

  ionViewWillEnter(): void {
    this.confirming.set(false);
    void this.library.refresh(Number(this.id()));
  }

  patch(change: Partial<TrackedShow>): void {
    void this.library.update(Number(this.id()), (s) => ({ ...s, ...change }));
  }

  setStatus(status: Status): void {
    if (status !== this.show()?.status) void this.library.update(Number(this.id()), (s) => withStatus(s, status));
  }

  mark(ids: number[], value: boolean): void {
    // A checkbox also reports changes made by the app itself; ignore those.
    const seen = new Set(this.show()?.watched);
    if (ids.every((i) => seen.has(i) === value)) return;
    void this.library.update(Number(this.id()), (s) => setWatched(s, ids, value));
  }

  async remove(): Promise<void> {
    if (!this.confirming()) {
      this.confirming.set(true);
      return;
    }
    const id = Number(this.id());
    await this.router.navigate(['/tabs/moje']);
    await this.library.remove(id);
  }
}
