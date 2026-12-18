import { Chapter } from '../../../../core/models/lesson.model';

export const FORMS: Chapter = {
  id: 'formular',
  title: 'Formulär',
  icon: 'edit_note',
  summary: 'Signal Forms: modell, fälttillstånd, validering, inskickning och egna kontroller.',
  lessons: [
    {
      id: 'signal-forms',
      title: 'Signal Forms: modell och fälttillstånd',
      summary: 'form(), [formField], fältträdet och skillnaden mot reactive forms.',
      level: 'grund',
      estimatedMinutes: 20,
      load: () => import('./lessons/signal-forms').then((m) => m.lesson),
    },
    {
      id: 'validering',
      title: 'Validering och formulärlogik',
      summary: 'Inbyggda och egna regler, jämförelser, villkor och validering mot servern.',
      level: 'fördjupning',
      estimatedMinutes: 25,
      load: () => import('./lessons/validering').then((m) => m.lesson),
    },
    {
      id: 'skicka-och-egna-kontroller',
      title: 'Skicka in, serverfel och egna kontroller',
      summary: 'FormRoot, submit(), fel från servern, FormValueControl och reactive forms.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/skicka-och-egna-kontroller').then((m) => m.lesson),
    },
  ],
};
