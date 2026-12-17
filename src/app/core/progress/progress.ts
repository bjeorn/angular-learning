import { computed, inject, Injectable, Signal, signal } from '@angular/core';
import { CURRICULUM } from '../content/curriculum';

export interface QuizResult {
  readonly correct: number;
  readonly total: number;
}

export interface ProgressSummary {
  readonly completed: number;
  readonly total: number;
  /** 0–100, avrundat. 0 om det inte finns något att göra. */
  readonly percent: number;
}

/** Nyckel för en lektion: `kapitelId/lektionId`. */
export type LessonKey = `${string}/${string}`;

export function lessonKey(chapterId: string, lessonId: string): LessonKey {
  return `${chapterId}/${lessonId}`;
}

function summary(completed: number, total: number): ProgressSummary {
  return { completed, total, percent: total === 0 ? 0 : Math.round((completed / total) * 100) };
}

/**
 * Håller användarens framsteg under sessionen. All state är signaler i minnet:
 * inget sparas, så en omladdning av sidan nollställer allt (medvetet val).
 *
 * Mönster: privata skrivbara signaler, publika läsbara (`asReadonly()`) och härledd
 * state via `computed()`. Signaler uppdateras alltid med nya objekt (immutabelt), så att
 * ändringar upptäcks.
 */
@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly chapters = inject(CURRICULUM);

  private readonly completedLessonsState = signal<ReadonlySet<LessonKey>>(new Set());
  private readonly quizResultsState = signal<ReadonlyMap<string, QuizResult>>(new Map());
  private readonly completedExercisesState = signal<ReadonlySet<string>>(new Set());

  readonly completedLessons = this.completedLessonsState.asReadonly();
  readonly quizResults = this.quizResultsState.asReadonly();
  readonly completedExercises = this.completedExercisesState.asReadonly();

  /** Framsteg per kapitel, nycklat på kapitel-id. */
  readonly chapterProgress: Signal<ReadonlyMap<string, ProgressSummary>> = computed(() => {
    const done = this.completedLessonsState();
    return new Map(
      this.chapters.map((chapter) => [
        chapter.id,
        summary(
          chapter.lessons.filter((l) => done.has(lessonKey(chapter.id, l.id))).length,
          chapter.lessons.length,
        ),
      ]),
    );
  });

  /** Framsteg över hela kursen. */
  readonly overallProgress: Signal<ProgressSummary> = computed(() => {
    let completed = 0;
    let total = 0;
    for (const p of this.chapterProgress().values()) {
      completed += p.completed;
      total += p.total;
    }
    return summary(completed, total);
  });

  /** Sant om något alls har registrerats under sessionen. */
  readonly hasProgress = computed(
    () =>
      this.completedLessonsState().size > 0 ||
      this.quizResultsState().size > 0 ||
      this.completedExercisesState().size > 0,
  );

  isLessonCompleted(chapterId: string, lessonId: string): boolean {
    return this.completedLessonsState().has(lessonKey(chapterId, lessonId));
  }

  setLessonCompleted(chapterId: string, lessonId: string, completed = true): void {
    const key = lessonKey(chapterId, lessonId);
    this.completedLessonsState.update((current) => {
      if (current.has(key) === completed) return current;
      const next = new Set(current);
      if (completed) next.add(key);
      else next.delete(key);
      return next;
    });
  }

  /** Senaste resultatet för ett quiz. `quizId` bör vara unikt, t.ex. `kapitel/lektion/quiz`. */
  quizResult(quizId: string): QuizResult | undefined {
    return this.quizResultsState().get(quizId);
  }

  recordQuizResult(quizId: string, result: QuizResult): void {
    this.quizResultsState.update((current) => new Map(current).set(quizId, result));
  }

  isExerciseCompleted(exerciseId: string): boolean {
    return this.completedExercisesState().has(exerciseId);
  }

  completeExercise(exerciseId: string): void {
    this.completedExercisesState.update((current) =>
      current.has(exerciseId) ? current : new Set(current).add(exerciseId),
    );
  }

  /** Nollställ allt. */
  reset(): void {
    this.completedLessonsState.set(new Set());
    this.quizResultsState.set(new Map());
    this.completedExercisesState.set(new Set());
  }
}
