import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { CodeBlock } from '../../../shared/code-block/code-block';
import { Quiz, QuizQuestion } from '../../../core/models/lesson.model';
import { ProgressService } from '../../../core/progress/progress';

/** Användarens val per fråga: frågans id -> valda alternativ-id:n. */
type Answers = Readonly<Record<string, readonly string[]>>;

/**
 * Hur ett alternativ ska visas efter rättning:
 * - `chosen-correct`: rätt alternativ som användaren valde
 * - `missed`: rätt alternativ som användaren inte valde
 * - `chosen-wrong`: fel alternativ som användaren valde
 * - `none`: fel alternativ som användaren inte valde
 */
export type OptionResult = 'chosen-correct' | 'missed' | 'chosen-wrong' | 'none';

export function optionResult(
  question: QuizQuestion,
  optionId: string,
  selected: readonly string[] = [],
): OptionResult {
  const isRight = question.correct.includes(optionId);
  const chosen = selected.includes(optionId);
  if (isRight) return chosen ? 'chosen-correct' : 'missed';
  return chosen ? 'chosen-wrong' : 'none';
}

export function isCorrect(question: QuizQuestion, selected: readonly string[] = []): boolean {
  return (
    selected.length === question.correct.length &&
    selected.every((id) => question.correct.includes(id))
  );
}

/**
 * Ett quiz. Svaren hålls lokalt i signaler; när användaren rättar sparas resultatet i
 * `ProgressService`. Svaren nollställs om quizet byts (linkedSignal på `section`).
 */
@Component({
  selector: 'app-quiz-section',
  imports: [
    NgTemplateOutlet,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatIconModule,
    MatRadioModule,
    CodeBlock,
  ],
  templateUrl: './quiz-section.html',
  styleUrl: './quiz-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuizSection {
  readonly section = input.required<Quiz>();
  /** `kapitel/lektion`, för att göra quiz-id globalt unikt. */
  readonly scope = input.required<string>();

  private readonly progress = inject(ProgressService);

  protected readonly quizId = computed(() => `${this.scope()}/${this.section().id}`);
  protected readonly answers = linkedSignal<Quiz, Answers>({
    source: this.section,
    computation: () => ({}),
  });
  protected readonly submitted = linkedSignal<Quiz, boolean>({
    source: this.section,
    computation: () => false,
  });

  protected readonly allAnswered = computed(() =>
    this.section().questions.every((q) => (this.answers()[q.id]?.length ?? 0) > 0),
  );

  protected readonly score = computed(
    () => this.section().questions.filter((q) => isCorrect(q, this.answers()[q.id])).length,
  );

  /** Tidigare resultat under sessionen (t.ex. om man lämnat och kommit tillbaka). */
  protected readonly previousResult = computed(() => this.progress.quizResult(this.quizId()));

  protected isSelected(question: QuizQuestion, optionId: string): boolean {
    return this.answers()[question.id]?.includes(optionId) ?? false;
  }

  protected selectSingle(question: QuizQuestion, optionId: string): void {
    this.answers.update((a) => ({ ...a, [question.id]: [optionId] }));
  }

  protected toggleMultiple(question: QuizQuestion, optionId: string, checked: boolean): void {
    this.answers.update((a) => {
      const current = a[question.id] ?? [];
      const next = checked ? [...current, optionId] : current.filter((id) => id !== optionId);
      return { ...a, [question.id]: next };
    });
  }

  protected questionCorrect(question: QuizQuestion): boolean {
    return isCorrect(question, this.answers()[question.id]);
  }

  protected optionResult(question: QuizQuestion, optionId: string): OptionResult {
    return optionResult(question, optionId, this.answers()[question.id]);
  }

  protected submit(): void {
    this.submitted.set(true);
    this.progress.recordQuizResult(this.quizId(), {
      correct: this.score(),
      total: this.section().questions.length,
    });
  }

  protected retry(): void {
    this.answers.set({});
    this.submitted.set(false);
  }
}
