import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  resource,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ExerciseSection, VisualizationSection } from '../../../core/models/lesson.model';
import { ProgressService } from '../../../core/progress/progress';
import { CodeBlock } from '../../../shared/code-block/code-block';

/**
 * Värd för sektioner som består av en lazy-laddad komponent: visualiseringar och övningar.
 * Komponenten laddas med `resource()` och renderas med `NgComponentOutlet`. Övningskomponenten
 * får sitt globala övnings-id som input `exerciseId` (om den deklarerar en sådan input).
 */
@Component({
  selector: 'app-component-section',
  imports: [
    NgComponentOutlet,
    MatButtonModule,
    MatCardModule,
    MatExpansionModule,
    MatIconModule,
    MatProgressSpinnerModule,
    CodeBlock,
  ],
  templateUrl: './component-section.html',
  styleUrl: './component-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentSection {
  readonly section = input.required<VisualizationSection | ExerciseSection>();
  /** `kapitel/lektion`, för att göra övnings-id globalt unikt. */
  readonly scope = input.required<string>();

  private readonly progress = inject(ProgressService);

  protected readonly exercise = computed(() => {
    const s = this.section();
    return s.kind === 'exercise' ? s : undefined;
  });

  protected readonly exerciseId = computed(() => `${this.scope()}/${this.exercise()?.id}`);
  protected readonly completed = computed(() =>
    this.progress.isExerciseCompleted(this.exerciseId()),
  );
  protected readonly showSolution = signal(false);

  protected readonly component = resource({
    params: () => this.section().component,
    loader: ({ params: load }) => load(),
  });

  protected readonly componentInputs = computed(() =>
    this.exercise() ? { exerciseId: this.exerciseId() } : {},
  );

  protected complete(): void {
    this.progress.completeExercise(this.exerciseId());
  }
}
