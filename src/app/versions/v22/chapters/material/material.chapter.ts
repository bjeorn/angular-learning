import { Chapter } from '../../../../core/models/lesson.model';

export const MATERIAL: Chapter = {
  id: 'material',
  title: 'Angular Material (M3)',
  icon: 'palette',
  summary:
    'Tema och tokens, färgsystemet, typografi och täthet, knappar och dialoger, och tillgänglighet.',
  lessons: [
    {
      id: 'tema-och-tokens',
      title: 'Tema, systemvariabler och tokens',
      summary: 'mat.theme(), ljust och mörkt läge, färgroller och overrides.',
      level: 'grund',
      estimatedMinutes: 20,
      load: () => import('./lessons/tema-och-tokens').then((m) => m.lesson),
    },
    {
      id: 'fargsystemet',
      title: 'Färgsystemet på djupet',
      summary: 'Color roles, surface containers, tonal elevation, inverse och fixed.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/fargsystemet').then((m) => m.lesson),
    },
    {
      id: 'typografi-form-tathet',
      title: 'Typografi, form och täthet',
      summary: 'Type scale, brand- och plain-typsnitt, shape-tokens och täthet per område.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/typografi-form-tathet').then((m) => m.lesson),
    },
    {
      id: 'komponenter-i-praktiken',
      title: 'Knappar, formulärfält och dialoger',
      summary:
        'matButton, showProgress, mat-form-field med Signal Forms och dialoger med bindings.',
      level: 'grund',
      estimatedMinutes: 20,
      load: () => import('./lessons/komponenter-i-praktiken').then((m) => m.lesson),
    },
    {
      id: 'tillganglighet',
      title: 'Tillgänglighet med Material och CDK',
      summary: 'Namn, besked med LiveAnnouncer, fokus och Angular Aria.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/tillganglighet').then((m) => m.lesson),
    },
  ],
};
