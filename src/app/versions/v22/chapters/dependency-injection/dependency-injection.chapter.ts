import { Chapter } from '../../../../core/models/lesson.model';

export const DEPENDENCY_INJECTION: Chapter = {
  id: 'dependency-injection',
  title: 'Dependency injection',
  icon: 'account_tree',
  summary: '@Service, inject(), providers, InjectionToken och injector-hierarkin.',
  lessons: [
    {
      id: 'tjanster',
      title: '@Service, inject() och injection context',
      summary: 'Tjänster i Angular 22, var inject() fungerar och lata tjänster med injectAsync().',
      level: 'grund',
      estimatedMinutes: 20,
      load: () => import('./lessons/tjanster').then((m) => m.lesson),
    },
    {
      id: 'providers',
      title: 'Providers och InjectionToken',
      summary: 'useClass, useValue, useFactory, useExisting, multi och egna provideX()-funktioner.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/providers').then((m) => m.lesson),
    },
    {
      id: 'injektorhierarkin',
      title: 'Injector-hierarkin',
      summary: 'Var instanser delas, tillstånd per vy, viewProviders och sökmodifierare.',
      level: 'fördjupning',
      estimatedMinutes: 20,
      load: () => import('./lessons/injektorhierarkin').then((m) => m.lesson),
    },
  ],
};
