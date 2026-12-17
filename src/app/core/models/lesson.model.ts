import { Type } from '@angular/core';

/**
 * Datamodell för plattformens innehåll.
 *
 * Hierarki: Chapter (kapitel) -> LessonRef (metadata, laddas direkt) -> Lesson (innehåll, lazy-laddas).
 * En lektion består av en ordnad lista av sektioner (LessonSection), där `kind` avgör hur
 * sektionen renderas.
 */

/** Laddar en standalone-komponent lazy, t.ex. `() => import('./x').then(m => m.X)`. */
export type ComponentLoader = () => Promise<Type<unknown>>;

export type LessonLevel = 'grund' | 'fördjupning' | 'avancerad';

/** Ett kapitel. Metadata laddas direkt (för navigeringen); lektionsinnehållet laddas lazy. */
export interface Chapter {
  /** URL-segment, t.ex. `signals` -> `/kapitel/signals`. */
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  /** Material Symbols-namn, t.ex. `bolt`. */
  readonly icon: string;
  readonly lessons: readonly LessonRef[];
}

/** Lektionens metadata plus en loader för själva innehållet. */
export interface LessonRef {
  /** URL-segment inom kapitlet, t.ex. `grunder` -> `/kapitel/signals/grunder`. */
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly level: LessonLevel;
  readonly estimatedMinutes: number;
  readonly load: () => Promise<Lesson>;
}

/** Själva lektionsinnehållet. */
export interface Lesson {
  readonly id: string;
  readonly title: string;
  /** Kort ingress som visas överst. Får innehålla enkel HTML (se `RichText`). */
  readonly intro: RichText;
  /** Vad läsaren ska kunna efteråt. */
  readonly objectives?: readonly string[];
  readonly sections: readonly LessonSection[];
}

/**
 * Text som får innehålla enkel inline-HTML (`<code>`, `<strong>`, `<em>`, `<a>`).
 * Renderas via `[innerHTML]` och saneras alltså av Angular.
 */
export type RichText = string;

export type LessonSection =
  | ExplanationSection
  | CodeExampleSection
  | CalloutSection
  | BestPracticeSection
  | VisualizationSection
  | ExerciseSection
  | QuizSection;

/** Löptext med rubrik. Varje element i `paragraphs` blir ett stycke. */
export interface ExplanationSection {
  readonly kind: 'explanation';
  readonly title?: string;
  readonly paragraphs: readonly RichText[];
}

export type CodeLanguage = 'typescript' | 'html' | 'scss' | 'css' | 'json' | 'bash';

export interface CodeFile {
  /** Filnamn som visas i fliken, t.ex. `counter.ts`. */
  readonly name: string;
  readonly language: CodeLanguage;
  readonly code: string;
}

/** Ett förklarat kodexempel: en eller flera filer plus kommentarer till utvalda rader. */
export interface CodeExampleSection {
  readonly kind: 'code';
  readonly title: string;
  readonly description?: RichText;
  readonly files: readonly CodeFile[];
  /** Förklaringar kopplade till rader, t.ex. `{ file: 'counter.ts', lines: '3-5', text: '...' }`. */
  readonly notes?: readonly CodeNote[];
}

export interface CodeNote {
  readonly file?: string;
  readonly lines: string;
  readonly text: RichText;
}

export type CalloutTone = 'info' | 'tip' | 'warning';

/** Kort markerad ruta: tips, varning eller info. */
export interface CalloutSection {
  readonly kind: 'callout';
  readonly tone: CalloutTone;
  readonly title?: string;
  readonly text: RichText;
}

/** Gör / undvik-lista för best practice. */
export interface BestPracticeSection {
  readonly kind: 'best-practice';
  readonly title?: string;
  readonly do: readonly RichText[];
  readonly dont: readonly RichText[];
}

/** En interaktiv visualisering av ett koncept, i form av en lazy-laddad komponent. */
export interface VisualizationSection {
  readonly kind: 'visualization';
  readonly title: string;
  readonly caption?: RichText;
  readonly component: ComponentLoader;
}

/**
 * En övning. Själva övningen är en lazy-laddad komponent som kan injicera `ProgressService`
 * och anropa `completeExercise(id)` när den är löst. Användaren kan också markera klart manuellt.
 */
export interface ExerciseSection {
  readonly kind: 'exercise';
  /** Unikt inom lektionen. */
  readonly id: string;
  readonly title: string;
  readonly instructions: RichText;
  readonly component?: ComponentLoader;
  readonly hints?: readonly RichText[];
  readonly solution?: readonly CodeFile[];
}

/** Ett quiz med en eller flera frågor. */
export interface QuizSection {
  readonly kind: 'quiz';
  /** Unikt inom lektionen. */
  readonly id: string;
  readonly title: string;
  readonly questions: readonly QuizQuestion[];
}

/**
 * `single`: exakt ett rätt svar (radioknappar). `multiple`: ett eller flera rätta svar (kryssrutor),
 * alla rätta och inga felaktiga måste väljas.
 */
export interface QuizQuestion {
  readonly id: string;
  readonly type: 'single' | 'multiple';
  readonly prompt: RichText;
  /** Valfri kodsnutt som frågan handlar om. */
  readonly code?: string;
  /** Språk för `code`. Standard är `typescript`. */
  readonly codeLanguage?: CodeLanguage;
  readonly options: readonly QuizOption[];
  /** `id` för de rätta alternativen. */
  readonly correct: readonly string[];
  /** Visas efter att man svarat, oavsett om svaret var rätt. */
  readonly explanation: RichText;
}

export interface QuizOption {
  readonly id: string;
  readonly text: RichText;
}
