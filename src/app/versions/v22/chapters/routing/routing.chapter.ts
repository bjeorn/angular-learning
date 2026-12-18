import { Chapter } from '../../../../core/models/lesson.model';

export const ROUTING: Chapter = {
  id: 'routing',
  title: 'Routing',
  icon: 'alt_route',
  summary: 'Routes, lazy loading, parametrar som inputs, guards, resolvers och route-resources.',
  lessons: [
    {
      id: 'routes-och-navigering',
      title: 'Routes, lazy loading och navigering',
      summary: 'Hur matchningen går till, lazy loading, nästlade routes och navigering.',
      level: 'grund',
      estimatedMinutes: 20,
      load: () => import('./lessons/routes-och-navigering').then((m) => m.lesson),
    },
    {
      id: 'parametrar-och-input',
      title: 'Parametrar som inputs',
      summary: 'withComponentInputBinding, återanvända komponenter och ärvda parametrar.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/parametrar-och-input').then((m) => m.lesson),
    },
    {
      id: 'guards-och-data',
      title: 'Guards, resolvers och route-resources',
      summary: 'Styr vem som får gå var och hämta data före eller under navigeringen.',
      level: 'fördjupning',
      estimatedMinutes: 25,
      load: () => import('./lessons/guards-och-data').then((m) => m.lesson),
    },
  ],
};
