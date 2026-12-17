import { CourseVersion } from '../../core/models/course.model';
import { Chapter } from '../../core/models/lesson.model';
import { MODERN_ANGULAR } from './chapters/modern-angular/modern-angular.chapter';
import { SIGNALS } from './chapters/signals/signals.chapter';

/** Placeholder för kapitel som ännu inte har några lektioner. */
function upcoming(id: string, title: string, icon: string, summary: string): Chapter {
  return { id, title, icon, summary, lessons: [] };
}

/**
 * Kursen för Angular 22: alla kapitel i den ordning de visas. Lägg till ett kapitel genom att
 * skapa `chapters/<id>/<id>.chapter.ts` och lägga in det här.
 */
export const V22: CourseVersion = {
  id: 'v22',
  label: 'Angular 22',
  angular: '22.3',
  material: '22.3',
  status: 'aktuell',
  highlights:
    'OnPush som standard, zoneless, signalbaserade API:er och Material 3 med design tokens.',
  chapters: [
    MODERN_ANGULAR,
    SIGNALS,
    upcoming(
      'templates',
      'Mallar och kontrollflöde',
      'code_blocks',
      'Bindningar, @if, @for, @switch, @let och @defer.',
    ),
    upcoming(
      'komponenter',
      'Komponenter i djupet',
      'widgets',
      'input(), output(), model(), content projection och livscykel.',
    ),
    upcoming(
      'dependency-injection',
      'Dependency injection',
      'account_tree',
      'inject(), providers, injektorhierarkin och InjectionToken.',
    ),
    upcoming(
      'routing',
      'Routing',
      'alt_route',
      'Routes, lazy loading, guards, resolvers och input-bindning.',
    ),
    upcoming(
      'formular',
      'Formulär',
      'edit_note',
      'Reactive forms, validering och signal-baserade formulär.',
    ),
    upcoming(
      'http',
      'HTTP och data',
      'cloud_download',
      'HttpClient, resource() och httpResource().',
    ),
    upcoming(
      'material',
      'Angular Material (M3)',
      'palette',
      'Komponenter, teman, design tokens och tillgänglighet.',
    ),
    upcoming(
      'testning',
      'Testning',
      'science',
      'Enhetstester med Vitest, TestBed och komponenttester.',
    ),
  ],
};
