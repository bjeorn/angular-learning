import { Chapter } from '../../../../core/models/lesson.model';

export const MODERN_ANGULAR: Chapter = {
  id: 'modern-angular',
  title: 'Modern Angular',
  icon: 'rocket_launch',
  summary:
    'För dig som kan grunderna: vad som skiljer Angular 22 från äldre kod, och hur lektionerna är uppbyggda.',
  lessons: [
    {
      id: 'komponenter-idag',
      title: 'Komponenter i Angular 22',
      summary:
        'Standalone, signaler, protected, OnPush som standard och zonlöst läge: samma komponent förr och nu.',
      level: 'grund',
      estimatedMinutes: 15,
      load: () => import('./lessons/komponenter-idag').then((m) => m.lesson),
    },
  ],
};
