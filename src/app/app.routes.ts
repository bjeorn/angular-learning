import { Routes } from '@angular/router';
import { CHAPTERS } from './core/content/curriculum';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Start',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  // Ett lazy-laddat route-träd per kapitel: /kapitel/<kapitel>/<lektion>.
  ...CHAPTERS.map((chapter) => ({
    path: `kapitel/${chapter.id}`,
    loadChildren: () => import('./lesson/chapter.routes').then((m) => m.chapterRoutes(chapter)),
  })),
  {
    path: '**',
    title: 'Sidan finns inte',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
