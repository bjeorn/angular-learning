import { Chapter } from '../../../../core/models/lesson.model';

export const FORMS: Chapter = {
  id: 'formular',
  title: 'Formulär',
  icon: 'edit_note',
  summary:
    'Signal Forms från grunden till migrering från reactive forms, listor, Material och tester.',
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
    {
      id: 'fran-reactive-forms',
      title: 'Från reactive forms till Signal Forms',
      summary:
        'API för API, skillnaderna som ger buggar och stegvis migrering med compat-API:erna.',
      level: 'fördjupning',
      estimatedMinutes: 25,
      load: () => import('./lessons/fran-reactive-forms').then((m) => m.lesson),
    },
    {
      id: 'listor-och-underformular',
      title: 'Listor och nästlade formulär',
      summary: 'Rader med applyEach, underformulär som komponenter och återanvändbara scheman.',
      level: 'fördjupning',
      estimatedMinutes: 25,
      load: () => import('./lessons/listor-och-underformular').then((m) => m.lesson),
    },
    {
      id: 'material-formular',
      title: 'Signal Forms med Angular Material',
      summary: 'mat-form-field och felvisning, ErrorStateMatcher, datepicker och stepper.',
      level: 'fördjupning',
      estimatedMinutes: 25,
      load: () => import('./lessons/material-formular').then((m) => m.lesson),
    },
    {
      id: 'designa-och-testa',
      title: 'Designa och testa formulär',
      summary: 'Formulärmodell och domänmodell, metadata, osparade ändringar och tester.',
      level: 'avancerad',
      estimatedMinutes: 25,
      load: () => import('./lessons/designa-och-testa').then((m) => m.lesson),
    },
  ],
};
