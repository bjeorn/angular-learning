import { Chapter } from '../../../../core/models/lesson.model';

export const HTTP: Chapter = {
  id: 'http',
  title: 'HTTP och data',
  icon: 'cloud_download',
  summary: 'HttpClient, interceptors, resource(), httpResource() och att spara data.',
  lessons: [
    {
      id: 'httpclient',
      title: 'HttpClient och interceptors',
      summary: 'Nyheterna i v22, anrop, fel, omförsök och funktionella interceptors.',
      level: 'grund',
      estimatedMinutes: 20,
      load: () => import('./lessons/httpclient').then((m) => m.lesson),
    },
    {
      id: 'resource-och-httpresource',
      title: 'resource() och httpResource()',
      summary: 'Hämta data som följer signaler, status, avbrott, chain() och debounced().',
      level: 'fördjupning',
      estimatedMinutes: 25,
      load: () => import('./lessons/resource-och-httpresource').then((m) => m.lesson),
    },
    {
      id: 'spara-och-fel',
      title: 'Spara data, fel och optimistiska uppdateringar',
      summary: 'Ändra med HttpClient, uppdatera resursen, rulla tillbaka och visa fel.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/spara-och-fel').then((m) => m.lesson),
    },
  ],
};
