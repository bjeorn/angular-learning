import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { Chapter, Lesson } from '../../core/models/lesson.model';
import { ProgressService } from '../../core/progress/progress';
import { CodeExampleSection } from '../sections/code-example-section/code-example-section';
import { ComponentSection } from '../sections/component-section/component-section';
import { QuizSection } from '../sections/quiz-section/quiz-section';

/** Renderar en lektion: ingress, mål och sektionerna i ordning, samt navigering inom kapitlet. */
@Component({
  selector: 'app-lesson-page',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    CodeExampleSection,
    ComponentSection,
    QuizSection,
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

  protected readonly completed = computed(() =>
    this.progress.isLessonCompleted(this.chapter().id, this.lesson().id),
  );

  private readonly index = computed(() =>
    this.chapter().lessons.findIndex((l) => l.id === this.lesson().id),
  );
  protected readonly previous = computed(() => this.chapter().lessons[this.index() - 1]);
  protected readonly next = computed(() => this.chapter().lessons[this.index() + 1]);

  /** Prefix för quiz- och övnings-id:n så att de blir unika i hela kursen. */
  protected readonly scope = computed(() => `${this.chapter().id}/${this.lesson().id}`);

  protected toggleCompleted(): void {
    this.progress.setLessonCompleted(this.chapter().id, this.lesson().id, !this.completed());
  }
}
