import { Chapter } from '../../core/models/lesson.model';

export const KOM_IGANG: Chapter = {
  id: 'kom-igang',
  title: 'Kom igång',
  icon: 'rocket_launch',
  summary: 'Hur plattformen fungerar och din första standalone-komponent.',
  lessons: [
    {
      id: 'forsta-komponenten',
      title: 'Din första komponent',
      summary: 'En standalone-komponent med en signal, och en rundtur bland lektionens delar.',
      level: 'grund',
      estimatedMinutes: 10,
      load: () => import('./lessons/forsta-komponenten').then((m) => m.lesson),
    },
  ],
};
