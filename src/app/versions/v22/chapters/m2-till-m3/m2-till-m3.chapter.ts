import { Chapter } from '../../../../core/models/lesson.model';

export const M2_TO_M3: Chapter = {
  id: 'm2-till-m3',
  title: 'Från M2 till M3',
  icon: 'swap_horiz',
  summary:
    'Vad som ändrades i Material 3, hur temafilen och egna komponenter migreras och vilka ' +
    'komponenter som beter sig annorlunda.',
  lessons: [
    {
      id: 'vad-andrades',
      title: 'Vad ändrades från M2 till M3',
      summary:
        'Från $theme-objekt till CSS-variabler: paletter, color roles, typografi och elevation.',
      level: 'grund',
      estimatedMinutes: 20,
      load: () => import('./lessons/vad-andrades').then((m) => m.lesson),
    },
    {
      id: 'migrera-temat',
      title: 'Migrera temafilen steg för steg',
      summary: 'Från m2-define-light-theme och .dark-theme till mat.theme() och color-scheme.',
      level: 'fördjupning',
      estimatedMinutes: 25,
      load: () => import('./lessons/migrera-temat').then((m) => m.lesson),
    },
    {
      id: 'egna-komponenter',
      title: 'Egna komponenter utan theme-mixins',
      summary: 'Systemvariabler och typografi-mixins i stället för m2-get-color-from-palette.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/egna-komponenter').then((m) => m.lesson),
    },
    {
      id: 'komponenter-som-andrats',
      title: 'Komponenter som beter sig annorlunda',
      summary:
        'color-attributet, gamla knappdirektiv, FAB, badge, tabs och CSS mot interna klasser.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/komponenter-som-andrats').then((m) => m.lesson),
    },
  ],
};
