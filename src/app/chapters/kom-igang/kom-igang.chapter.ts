import { Chapter } from '../../core/models/lesson.model';

export const KOM_IGANG: Chapter = {
  id: 'kom-igang',
  title: 'Kom igång',
  icon: 'rocket_launch',
  summary: 'Din första standalone-komponent, och hur lektionerna är uppbyggda.',
  lessons: [
    {
      id: 'forsta-komponenten',
      title: 'Din första komponent',
      summary:
        'En standalone-komponent med en signal: mall, set() och update(), protected och OnPush.',
      level: 'grund',
      estimatedMinutes: 15,
      load: () => import('./lessons/forsta-komponenten').then((m) => m.lesson),
    },
  ],
};
