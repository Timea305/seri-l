import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent, IonHeader, IonItem, IonLabel, IonList, IonProgressBar, IonSegment,
  IonSegmentButton, IonThumbnail, IonTitle, IonToolbar,
} from '@ionic/angular';
import { LibraryService } from '../core/library.service';
import { STATUS_LABELS, Status, code, progress, upcoming } from '../core/progress';

@Component({
  selector: 'app-list',
  imports: [
    RouterLink, IonContent, IonHeader, IonItem, IonLabel, IonList, IonProgressBar,
    IonSegment, IonSegmentButton, IonThumbnail, IonTitle, IonToolbar,
  ],
  template: `
    <ion-header>
      <ion-toolbar><ion-title>{{ favouritesOnly() ? 'Obľúbené' : 'Moje seriály' }}</ion-title></ion-toolbar>
      @if (!favouritesOnly()) {
        <ion-toolbar>
          <ion-segment [value]="filter()" (ionChange)="filter.set($any($event).detail.value)">
            @for (s of statuses; track s) {
              <ion-segment-button [value]="s"><ion-label>{{ labels[s] }}</ion-label></ion-segment-button>
            }
          </ion-segment>
        </ion-toolbar>
      }
    </ion-header>
    <ion-content>
      @if (library.loaded()) {
        <ion-list>
          @for (row of rows(); track row.show.id) {
            <ion-item [routerLink]="['/tabs/serial', row.show.id]">
              <ion-thumbnail slot="start">
                @if (row.show.image) { <img [src]="row.show.image" alt="" /> } @else { <div class="noimg"></div> }
              </ion-thumbnail>
              <ion-label>
                <h2>{{ row.show.name }}</h2>
                <p>
                  @if (row.next) { Ďalej: {{ code(row.next) }} }
                  @else { {{ labels[row.show.status] }} }
                  · {{ row.done }}/{{ row.total }}
                </p>
                @if (row.soon) { <p>Nová časť: {{ row.soon.text }}</p> }
                <ion-progress-bar [value]="row.total ? row.done / row.total : 0" />
              </ion-label>
            </ion-item>
          } @empty {
            <div class="empty">
              {{ favouritesOnly() ? 'Obľúbený seriál označíš srdiečkom v jeho detaile.'
                 : 'Zatiaľ tu nič nie je. Seriál pridáš cez záložku Hľadať.' }}
            </div>
          }
        </ion-list>
      }
    </ion-content>
  `,
})
export class ListPage {
  readonly favouritesOnly = input<boolean | undefined>(false);
  readonly library = inject(LibraryService);
  readonly filter = signal<Status>('pozeram');
  readonly labels = STATUS_LABELS;
  readonly statuses: Status[] = ['pozeram', 'chcem', 'dopozerane'];
  readonly code = code;
  readonly rows = computed(() =>
    this.library
      .shows()
      .filter((s) => (this.favouritesOnly() ? s.favourite : s.status === this.filter()))
      .map((show) => ({ show, ...progress(show), soon: upcoming(show) })),
  );
}
