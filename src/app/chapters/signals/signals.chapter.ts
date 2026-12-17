import { Chapter } from '../../core/models/lesson.model';

/** Lektionerna läggs till här, se README för hur en lektion registreras. */
export const SIGNALS: Chapter = {
  id: 'signals',
  title: 'Signals',
  icon: 'bolt',
  summary: 'signal(), computed(), effect() och linkedSignal(): Angulars reaktiva grund.',
  lessons: [
    {
      id: 'grunder',
      title: 'Grunderna i signals',
      summary: 'signal(), computed() och effect(), med en levande graf att experimentera med.',
      level: 'grund',
      estimatedMinutes: 20,
      load: () => import('./lessons/grunder').then((m) => m.lesson),
    },
  ],
};
