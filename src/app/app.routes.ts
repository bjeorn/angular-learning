import { Route, Routes } from '@angular/router';
import { defaultVersion, VERSIONS } from './core/content/versions';
import { CourseVersion } from './core/models/course.model';

const current = defaultVersion(VERSIONS);

/** En versions route-träd: startsida plus ett lazy-laddat träd per kapitel. */
function versionRoute(version: CourseVersion): Route {
  return {
    path: version.id,
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: version.label,
        loadComponent: () => import('./pages/home/home').then((m) => m.Home),
      },
      {
        path: 'ordlista',
        title: `Ordlista – ${version.label}`,
        loadComponent: () => import('./pages/glossary/glossary').then((m) => m.Glossary),
      },
      // /<version>/kapitel/<kapitel>/<lektion>
      ...version.chapters.map((chapter) => ({
        path: `kapitel/${chapter.id}`,
        loadChildren: () =>
          import('./lesson/chapter.routes').then((m) => m.chapterRoutes(version.id, chapter)),
      })),
    ],
  };
}

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: `/${current.id}` },
  ...VERSIONS.map(versionRoute),
  // Adresser från innan kursen fick versioner pekar på den aktuella versionen.
  {
    path: 'kapitel/:chapterId',
    pathMatch: 'full',
    redirectTo: `/${current.id}/kapitel/:chapterId`,
  },
  {
    path: 'kapitel/:chapterId/:lessonId',
    pathMatch: 'full',
    redirectTo: `/${current.id}/kapitel/:chapterId/:lessonId`,
  },
  {
    path: '**',
    title: 'Sidan finns inte',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
