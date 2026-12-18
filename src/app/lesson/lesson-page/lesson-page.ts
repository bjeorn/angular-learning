import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import {
  Chapter,
  DocSource,
  LESSON_PARTS,
  Lesson,
  LessonPart,
} from '../../core/models/lesson.model';
import { CourseService } from '../../core/content/course.service';
import { ProgressService } from '../../core/progress/progress';
import { CodeExampleSection } from '../sections/code-example-section/code-example-section';
import { ComponentSection } from '../sections/component-section/component-section';
import { QuizSection } from '../sections/quiz-section/quiz-section';
import { TermsDirective } from '../../shared/terms/terms';

/** Ikon och etikett för länkar under "Läs mer". */
const SOURCE_ICON: Record<DocSource, string> = {
  guide: 'menu_book',
  api: 'data_object',
  tutorial: 'school',
  material: 'palette',
};
const SOURCE_LABEL: Record<DocSource, string> = {
  guide: 'Guide',
  api: 'API-referens',
  tutorial: 'Tutorial',
  material: 'Angular Material',
};

/** Delarna som numreras, i ordning. "Efter lektionen kan du" står överst och numreras inte. */
const NUMBERED_PARTS: readonly Exclude<LessonPart, 'objectives'>[] = [
  'walkthrough',
  'pitfalls',
  'bestPractice',
  'exercises',
  'quiz',
  'summary',
  'readMore',
];

/**
 * Renderar en lektion enligt den fasta mallen (se `Lesson`): samma delar, i samma ordning och med
 * samma rubriker i varje lektion. Valfria delar som saknas hoppas över och numreringen anpassas.
 */
@Component({
  selector: 'app-lesson-page',
  imports: [
    RouterLink,
    NgTemplateOutlet,
    MatButtonModule,
    MatIconModule,
    CodeExampleSection,
    ComponentSection,
    QuizSection,
    TermsDirective,
  ],
  templateUrl: './lesson-page.html',
  styleUrl: './lesson-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LessonPage {
  /** Från route-data. */
  readonly chapter = input.required<Chapter>();
  /** Från resolvern i `chapter.routes.ts`. */
  readonly lesson = input.required<Lesson>();

  private readonly progress = inject(ProgressService);
  protected readonly course = inject(CourseService);
  private readonly document = inject(DOCUMENT);

  protected readonly parts = LESSON_PARTS;
  protected readonly sourceIcon = SOURCE_ICON;
  protected readonly sourceLabel = SOURCE_LABEL;

  /** De delar som finns i just den här lektionen, numrerade från 1. */
  protected readonly outline = computed(() => {
    const lesson = this.lesson();
    return NUMBERED_PARTS.filter(
      (key) =>
        (key !== 'pitfalls' || !!lesson.pitfalls?.length) &&
        (key !== 'exercises' || !!lesson.exercises?.length),
    ).map((key, i) => ({ key, title: LESSON_PARTS[key], number: i + 1 }));
  });

  protected readonly completed = computed(() =>
    this.progress.isLessonCompleted(this.chapter().id, this.lesson().id),
  );

  protected readonly index = computed(() =>
    this.chapter().lessons.findIndex((l) => l.id === this.lesson().id),
  );
  protected readonly chapterNumber = computed(
    () => this.course.chapters().findIndex((c) => c.id === this.chapter().id) + 1,
  );
  protected readonly previous = computed(() => this.chapter().lessons[this.index() - 1]);
  protected readonly next = computed(() => this.chapter().lessons[this.index() + 1]);

  /** Prefix för quiz- och övnings-id:n så att de blir unika i alla kursversioner. */
  protected readonly scope = computed(
    () => `${this.course.version().id}/${this.chapter().id}/${this.lesson().id}`,
  );

  protected partNumber(key: LessonPart): number | undefined {
    return this.outline().find((p) => p.key === key)?.number;
  }

  /** Domännamnet i en länk, t.ex. `angular.dev`. */
  protected host(url: string): string {
    return new URL(url).host;
  }

  /** Ankarlänkarna scrollar själva, eftersom innehållet scrollar i sidenav och inte i fönstret. */
  protected scrollToPart(event: Event, key: LessonPart): void {
    const target = this.document.getElementById(`part-${key}`);
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
    }
  }

  protected toggleCompleted(): void {
    this.progress.setLessonCompleted(this.chapter().id, this.lesson().id, !this.completed());
  }
}
