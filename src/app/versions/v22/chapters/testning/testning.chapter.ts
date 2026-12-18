import { Chapter } from '../../../../core/models/lesson.model';

export const TESTING: Chapter = {
  id: 'testning',
  title: 'Testning',
  icon: 'science',
  summary: 'Vitest och TestBed, HTTP och tid, harnesses och routing.',
  lessons: [
    {
      id: 'vitest-och-testbed',
      title: 'Vitest och TestBed',
      summary: 'Tjänster, komponenter, whenStable(), setInput() och bindings.',
      level: 'grund',
      estimatedMinutes: 20,
      load: () => import('./lessons/vitest-och-testbed').then((m) => m.lesson),
    },
    {
      id: 'http-och-tid',
      title: 'Testa HTTP, resurser och tid',
      summary: 'HttpTestingController, httpResource() i tester och falska timers.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/http-och-tid').then((m) => m.lesson),
    },
    {
      id: 'harnesses-och-routing',
      title: 'Harnesses, routing och vad du ska testa',
      summary: 'Materials harnesses, egna harnesses, RouterTestingHarness och teststrategi.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/harnesses-och-routing').then((m) => m.lesson),
    },
  ],
};
