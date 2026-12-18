import { Chapter } from '../../../../core/models/lesson.model';

export const COMPONENTS: Chapter = {
  id: 'komponenter',
  title: 'Komponenter i djupet',
  icon: 'widgets',
  summary: 'input(), output(), model(), content projection, queries, livscykel och host-element.',
  lessons: [
    {
      id: 'input-output-model',
      title: 'input(), output() och model()',
      summary: 'Komponentens API med signaler: transforms, linkedSignal och tvåvägsbindning.',
      level: 'grund',
      estimatedMinutes: 20,
      load: () => import('./lessons/input-output-model').then((m) => m.lesson),
    },
    {
      id: 'innehallsprojektion',
      title: 'Content projection och queries',
      summary:
        'ng-content med flera platser, lat innehåll med ng-template, viewChild och contentChild.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/innehallsprojektion').then((m) => m.lesson),
    },
    {
      id: 'livscykel',
      title: 'Livscykel och host-element',
      summary:
        'Ordningen mellan stegen, DestroyRef, render-callbacks med faser och host-bindningar.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/livscykel').then((m) => m.lesson),
    },
  ],
};
