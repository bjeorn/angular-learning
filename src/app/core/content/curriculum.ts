import { InjectionToken } from '@angular/core';
import { KOM_IGANG } from '../../chapters/kom-igang/kom-igang.chapter';
import { SIGNALS } from '../../chapters/signals/signals.chapter';
import { Chapter } from '../models/lesson.model';

/** Placeholder för kapitel som ännu inte har några lektioner. */
function upcoming(id: string, title: string, icon: string, summary: string): Chapter {
  return { id, title, icon, summary, lessons: [] };
}

/**
 * Kursplanen: alla kapitel i den ordning de visas. Lägg till ett kapitel genom att skapa
 * `chapters/<id>/<id>.chapter.ts` och lägga in det här.
 */
export const CHAPTERS: readonly Chapter[] = [
  KOM_IGANG,
  SIGNALS,
  upcoming(
    'templates',
    'Templates och kontrollflöde',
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
  upcoming('http', 'HTTP och data', 'cloud_download', 'HttpClient, resource() och httpResource().'),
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
];

/** Token så att tester och tjänster kan få en egen kursplan. */
export const CURRICULUM = new InjectionToken<readonly Chapter[]>('CURRICULUM', {
  providedIn: 'root',
  factory: () => CHAPTERS,
});

export function findChapter(chapters: readonly Chapter[], id: string): Chapter | undefined {
  return chapters.find((c) => c.id === id);
}
