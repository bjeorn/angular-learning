import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ProgressService } from '../../../../../../core/progress/progress';
import { CodeBlock } from '../../../../../../shared/code-block/code-block';

type Action = 'increment' | 'double' | 'reset';

interface Step {
  readonly action: Action;
  readonly label: string;
  readonly code: string;
  readonly value: number;
}

const ACTIONS: Readonly<
  Record<Action, { label: string; code: string; run: (n: number) => number }>
> = {
  increment: { label: '+1', code: 'count.update((n) => n + 1)', run: (n) => n + 1 },
  double: { label: '×2', code: 'count.update((n) => n * 2)', run: (n) => n * 2 },
  reset: { label: 'Nollställ', code: 'count.set(0)', run: () => 0 },
};

/** Klicken som ska förutsägas, i ordning. */
export const SEQUENCE: readonly Action[] = [
  'increment',
  'increment',
  'double',
  'reset',
  'increment',
  'double',
  'increment',
];

const COUNTER_CODE = `export class Counter {
  protected readonly count = signal(0);

  protected increment(): void {
    this.count.update((n) => n + 1);
  }

  protected double(): void {
    this.count.update((n) => n * 2);
  }

  protected reset(): void {
    this.count.set(0);
  }
}`;

/**
 * Övning: förutsäg vad räknaren visar efter en serie klick. Tränar skillnaden mellan `set()`
 * (ersätter värdet) och `update()` (räknar fram nästa värde från det förra).
 */
@Component({
  selector: 'app-predict-counter',
  imports: [MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, CodeBlock],
  template: `
    <app-code-block [code]="code" name="counter.ts" />

    <p>Räknaren börjar på 0. Någon klickar på knapparna i den här ordningen:</p>
    <ol class="sequence">
      @for (step of steps; track $index) {
        <li>
          <strong>{{ step.label }}</strong>
        </li>
      }
    </ol>

    <form class="guess" (submit)="$event.preventDefault(); check()">
      <mat-form-field appearance="outline" subscriptSizing="dynamic">
        <mat-label>Vad visar count() till sist?</mat-label>
        <input
          matInput
          type="number"
          inputmode="numeric"
          [value]="guess()"
          (input)="guess.set($any($event.target).value)"
        />
      </mat-form-field>
      <button matButton="filled" type="submit" [disabled]="guess() === ''">Kontrollera</button>
    </form>

    @if (result(); as r) {
      <p class="result" [class]="r" role="status">
        <mat-icon aria-hidden="true">{{ r === 'right' ? 'check_circle' : 'cancel' }}</mat-icon>
        @if (r === 'right') {
          Rätt! <code>count()</code> blir {{ answer }}.
        } @else {
          Inte riktigt. Prova igen, eller kör klicken och se vad som händer.
        }
      </p>
    }

    @if (result()) {
      <button matButton="outlined" type="button" (click)="showTrace.set(true)">
        Kör klicken steg för steg
      </button>
    }

    @if (showTrace()) {
      <table class="trace">
        <thead>
          <tr>
            <th scope="col">Klick</th>
            <th scope="col">Anrop</th>
            <th scope="col"><code>count()</code></th>
          </tr>
        </thead>
        <tbody>
          @for (step of steps; track $index) {
            <tr>
              <td>{{ step.label }}</td>
              <td>
                <code>{{ step.code }}</code>
              </td>
              <td>{{ step.value }}</td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
  styles: `
    .sequence {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 24px;
      padding-left: 20px;
    }
    .guess {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      margin: 8px 0;
    }
    .result {
      display: flex;
      align-items: center;
      gap: 6px;
      &.right mat-icon {
        color: var(--mat-sys-primary);
      }
      &.wrong mat-icon {
        color: var(--mat-sys-error);
      }
    }
    .trace {
      border-collapse: collapse;
      margin-top: 12px;
      th,
      td {
        text-align: left;
        padding: 4px 12px;
        border-bottom: 1px solid var(--mat-sys-outline-variant);
      }
    }
  `,
})
export class PredictCounter {
  /** Sätts av lektionssidan (ComponentSection). */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly code = COUNTER_CODE;
  protected readonly steps: readonly Step[] = buildSteps(SEQUENCE);
  protected readonly answer = this.steps.at(-1)!.value;

  protected readonly guess = signal('');
  protected readonly checkedGuess = signal<number | null>(null);
  protected readonly showTrace = signal(false);

  protected readonly result = computed(() => {
    const checked = this.checkedGuess();
    if (checked === null) return null;
    return checked === this.answer ? 'right' : 'wrong';
  });

  protected check(): void {
    this.checkedGuess.set(Number(this.guess()));
    // Målet kontrolleras här i stället för i en effect(): effects ska inte sprida tillstånd.
    const id = this.exerciseId();
    if (id && this.result() === 'right') this.progress.completeExercise(id);
  }
}

function buildSteps(sequence: readonly Action[]): Step[] {
  let value = 0;
  return sequence.map((action) => {
    const { label, code, run } = ACTIONS[action];
    value = run(value);
    return { action, label, code, value };
  });
}
