import { Chapter } from '../../../../core/models/lesson.model';

export const ROUTING: Chapter = {
  id: 'routing',
  title: 'Routing',
  icon: 'alt_route',
  summary: 'Routes, lat laddning, parametrar som inputs, guards, resolvers och route-resources.',
  lessons: [
    {
      id: 'routes-och-navigering',
      title: 'Routes, lat laddning och navigering',
      summary: 'Hur matchningen går till, lat laddning, nästlade routes och navigering.',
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
