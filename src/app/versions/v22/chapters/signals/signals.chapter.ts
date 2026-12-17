import { Chapter } from '../../../../core/models/lesson.model';

/** Lektionerna läggs till här, se README för hur en lektion registreras. */
export const SIGNALS: Chapter = {
  id: 'signals',
  title: 'Signaler',
  icon: 'bolt',
  summary: 'signal(), computed() och effect(): Angulars reaktiva grund.',
  lessons: [
    {
      id: 'signal-och-computed',
      title: 'signal() och computed()',
      summary: 'Skrivbara och härledda signaler, med en levande signalgraf att experimentera med.',
      level: 'grund',
      estimatedMinutes: 20,
      load: () => import('./lessons/signal-och-computed').then((m) => m.lesson),
    },
    {
      id: 'effect',
      title: 'effect() och sidoeffekter',
      summary: 'När effect() passar, när den körs, untracked() och afterRenderEffect().',
      level: 'grund',
      estimatedMinutes: 15,
      load: () => import('./lessons/effect').then((m) => m.lesson),
    },
  ],
};
