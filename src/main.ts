import { Component, isDevMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, Routes, provideRouter, withComponentInputBinding, withHashLocation } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { IonApp, IonRouterOutlet, IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';
import { DetailPage } from './app/pages/detail.page';
import { ListPage } from './app/pages/list.page';
import { SearchPage } from './app/pages/search.page';
import { StatsPage } from './app/pages/stats.page';
import { TabsPage } from './app/pages/tabs.page';

@Component({
  selector: 'app-root',
  template: '<ion-app><ion-router-outlet /></ion-app>',
  imports: [IonApp, IonRouterOutlet],
})
class AppComponent {}

const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      { path: 'moje', component: ListPage },
      { path: 'hladat', component: SearchPage },
      { path: 'oblubene', component: ListPage, data: { favouritesOnly: true } },
      { path: 'statistiky', component: StatsPage },
      { path: 'serial/:id', component: DetailPage },
      { path: '', redirectTo: 'moje', pathMatch: 'full' },
    ],
  },
  { path: '', redirectTo: 'tabs/moje', pathMatch: 'full' },
];

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withHashLocation(), withComponentInputBinding()),
    provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode() }),
  ],
});
