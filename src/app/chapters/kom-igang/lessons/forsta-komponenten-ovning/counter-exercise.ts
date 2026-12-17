import { Component, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { ProgressService } from '../../../../core/progress/progress';

/** Övningskomponent: rapporterar till ProgressService när målet är nått. */
@Component({
  selector: 'app-counter-exercise',
  imports: [MatButtonModule],
  template: `
    <p>
      Antal klick: <strong>{{ count() }}</strong> av {{ goal }}
    </p>
    <button matButton="tonal" type="button" (click)="increment()">+1</button>
  `,
})
export class CounterExercise {
  /** Sätts av lektionssidan (ComponentSection). */
  readonly exerciseId = input<string>();

  protected readonly goal = 5;
  protected readonly count = signal(0);
  private readonly progress = inject(ProgressService);

  protected increment(): void {
    this.count.update((n) => n + 1);
    // Målet kontrolleras här i stället för i en effect(): effects ska inte sprida tillstånd.
    const id = this.exerciseId();
    if (id && this.count() >= this.goal) this.progress.completeExercise(id);
  }
}
