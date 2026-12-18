import { Type } from '@angular/core';

/**
 * Datamodell för plattformens innehåll.
 *
 * Hierarki: Chapter (kapitel) -> LessonRef (metadata, laddas direkt) -> Lesson (innehåll, lazy-laddas).
 * En lektion följer en fast mall (se `Lesson`). Inom mallens delar är innehållet sektioner där
 * `kind` avgör hur sektionen renderas.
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
  /** URL-segment inom kapitlet, t.ex. `effect` -> `/kapitel/signals/effect`. */
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly level: LessonLevel;
  readonly estimatedMinutes: number;
  readonly load: () => Promise<Lesson>;
}

/**
 * Själva lektionsinnehållet.
 *
 * Alla lektioner följer samma mall så att läsaren känner igen sig. Delarna renderas alltid i
 * den här ordningen, med samma rubriker (se `LESSON_PARTS`):
 *
 * 1. Ingress och "Efter lektionen kan du" (`intro`, `objectives`)
 * 2. Genomgång (`walkthrough`): förklaringar, kodexempel, visualiseringar och rutor
 * 3. Vanliga misstag (`pitfalls`, valfri): fel kod bredvid rätt kod
 * 4. Best practice (`bestPractice`): gör / undvik
 * 5. Öva (`exercises`, valfri): interaktiva övningar
 * 6. Testa dig själv (`quiz`)
 * 7. Sammanfattning (`summary`): det viktigaste i punktform
 * 8. Läs mer (`readMore`): länkar till den officiella dokumentationen
 */
export interface Lesson {
  readonly id: string;
  readonly title: string;
  /** Kort ingress som visas överst. Får innehålla enkel HTML (se `RichText`). */
  readonly intro: RichText;
  /** Vad läsaren ska kunna efteråt. 2-5 punkter som börjar med ett verb. */
  readonly objectives: readonly string[];
  /** Själva genomgången av konceptet, i ordning. */
  readonly walkthrough: readonly WalkthroughSection[];
  /** Vanliga misstag, helst som kodexempel med en fel- och en rätt-flik. */
  readonly pitfalls?: readonly PitfallSection[];
  readonly bestPractice: BestPractice;
  readonly exercises?: readonly ExerciseSection[];
  readonly quiz: Quiz;
  /** Det viktigaste att komma ihåg, 3-6 korta punkter. */
  readonly summary: readonly RichText[];
  /** Länkar till den officiella dokumentationen (angular.dev, material.angular.dev). */
  readonly readMore: readonly DocLink[];
}

/** De fasta delarna i en lektion, i den ordning de visas. Används för rubriker och ankare. */
export const LESSON_PARTS = {
  objectives: 'Efter lektionen kan du',
  walkthrough: 'Genomgång',
  pitfalls: 'Vanliga misstag',
  bestPractice: 'Best practice',
  exercises: 'Öva',
  quiz: 'Testa dig själv',
  summary: 'Sammanfattning',
  readMore: 'Läs mer',
} as const;

export type LessonPart = keyof typeof LESSON_PARTS;

/** Sektioner som får förekomma i genomgången. */
export type WalkthroughSection =
  ExplanationSection | CodeExampleSection | CalloutSection | VisualizationSection;

/** Sektioner som får förekomma under "Vanliga misstag". */
export type PitfallSection = CodeExampleSection | CalloutSection;

/** Gör / undvik-listan under "Best practice". */
export interface BestPractice {
  readonly do: readonly RichText[];
  readonly dont: readonly RichText[];
}

/** Lektionens quiz. Rubriken är alltid "Testa dig själv". */
export interface Quiz {
  /** Unikt inom lektionen. */
  readonly id: string;
  readonly questions: readonly QuizQuestion[];
}

/** Var en länk under "Läs mer" pekar. Styr ikon och etikett. */
export type DocSource = 'guide' | 'api' | 'tutorial' | 'material';

/** En länk till officiell dokumentation. */
export interface DocLink {
  readonly title: string;
  /** Absolut https-URL till angular.dev eller material.angular.dev. */
  readonly url: string;
  readonly source: DocSource;
  /** En mening om vad man hittar där. */
  readonly description?: string;
}

/**
 * Text som får innehålla enkel inline-HTML (`<code>`, `<strong>`, `<em>`, `<dfn>`).
 * Renderas via `[innerHTML]` och saneras alltså av Angular. Ingen `<a href>`: en vanlig länk
 * laddar om sidan och nollställer sessionens framsteg.
 *
 * Svensk löptext; en svensk term som översätter ett engelskt begrepp markeras med `<dfn>` första
 * gången i lektionen och måste finnas i ordlistan (`core/content/glossary.ts`, se README).
 */
export type RichText = string;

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
