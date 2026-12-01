import { Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { heart, search, statsChart, tv } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="moje"><ion-icon name="tv" /><ion-label>Moje</ion-label></ion-tab-button>
        <ion-tab-button tab="hladat"><ion-icon name="search" /><ion-label>Hľadať</ion-label></ion-tab-button>
        <ion-tab-button tab="oblubene"><ion-icon name="heart" /><ion-label>Obľúbené</ion-label></ion-tab-button>
        <ion-tab-button tab="statistiky"><ion-icon name="stats-chart" /><ion-label>Štatistiky</ion-label></ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {
  constructor() {
    addIcons({ tv, search, heart, statsChart });
  }
}
