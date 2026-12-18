import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';

export type TestKind = 'isolerat' | 'komponent';

export interface TestScenario {
  readonly id: string;
  readonly text: string;
  readonly correct: TestKind;
  readonly why: string;
}

export const TEST_SCENARIOS: readonly TestScenario[] = [
  {
    id: 'required',
    text: 'E-posten är obligatorisk och måste ha rätt format.',
    correct: 'isolerat',
    why: 'Bara regler i schemat. Kontrollera errors() efter value.set().',
  },
  {
    id: 'losenord',
    text: 'Bekräfta lösenord ger fel när det skiljer sig från lösenordet.',
    correct: 'isolerat',
    why: 'En regel som jämför två fält. Ändra båda och läs felen, utan DOM.',
  },
  {
    id: 'villkor',
    text: 'Organisationsnumret krävs bara när kunden är ett företag.',
    correct: 'isolerat',
    why: 'Villkorade regler med applyWhen eller when testas genom att ändra värdet villkoret läser.',
  },
  {
    id: 'visning',
    text: 'Fälten visar bokningen som kommer in som input.',
    correct: 'komponent',
    why: 'Det gäller bindningen från modell till element, så elementen behövs.',
  },
  {
    id: 'stjarnor',
    text: 'Den egna stjärnkontrollen sätter värdet när användaren klickar på en stjärna.',
    correct: 'komponent',
    why: 'En egen kontroll med egen mall. Klicket och bindningen kräver DOM.',
  },
  {
    id: 'fokus',
    text: 'Första ogiltiga fältet får fokus när inskickningen misslyckas.',
    correct: 'komponent',
    why: 'Fokus finns bara i DOM:en. focusBoundControl() behöver ett bundet element.',
  },
];

/**
 * Laboration: välj isolerat test eller komponenttest för sex beteenden i ett formulär.
 * Övningen är klar när alla val är rätt.
 */
@Component({
  selector: 'app-test-choice-lab',
  imports: [MatButtonModule, MatButtonToggleModule, MatIconModule],
  template: `
    <ol class="scenarios">
      @for (scenario of scenarios; track scenario.id; let i = $index) {
        <li>
          <span class="text">{{ scenario.text }}</span>
          <mat-button-toggle-group
            [attr.aria-label]="'Testsätt för beteende ' + (i + 1)"
            [value]="picked()[scenario.id] ?? null"
            (change)="pick(scenario.id, $event.value)"
          >
            <mat-button-toggle value="isolerat">Isolerat</mat-button-toggle>
            <mat-button-toggle value="komponent">Komponent</mat-button-toggle>
          </mat-button-toggle-group>
          @if (picked()[scenario.id]; as choice) {
            <p class="feedback" [class.wrong]="choice !== scenario.correct">
              <mat-icon aria-hidden="true">{{
                choice === scenario.correct ? 'check_circle' : 'cancel'
              }}</mat-icon>
              <span>
                <strong>{{
                  choice === scenario.correct ? 'Rätt.' : 'Inte det bästa valet.'
                }}</strong>
                {{ scenario.why }}
              </span>
            </p>
          }
        </li>
      }
    </ol>

    <div class="actions">
      <button matButton type="button" (click)="reset()">Börja om</button>
    </div>

    <p class="goal" role="status">
      @if (done()) {
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Alla rätt. Regler, villkor och jämförelser testas isolerat. Bindningar, egna kontroller
          och fokus testas med en komponent.
        </span>
      } @else {
        <span>{{ correctCount() }} av {{ scenarios.length }} rätt.</span>
      }
    </p>
  `,
  styles: `
    .scenarios {
      margin: 0;
      padding-left: 1.5em;
      display: grid;
      gap: 12px;
    }
    li {
      display: grid;
      gap: 6px;
      justify-items: start;
    }
    .feedback,
    .goal {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      margin: 0;
    }
    .feedback mat-icon,
    .goal mat-icon {
      color: var(--mat-sys-primary);
    }
    .feedback.wrong mat-icon {
      color: var(--mat-sys-error);
    }
    .actions {
      margin-top: 12px;
    }
  `,
})
export class TestChoiceLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly scenarios = TEST_SCENARIOS;
  protected readonly picked = signal<Readonly<Record<string, TestKind>>>({});

  protected readonly correctCount = computed(
    () => TEST_SCENARIOS.filter((s) => this.picked()[s.id] === s.correct).length,
  );
  protected readonly done = computed(() => this.correctCount() === TEST_SCENARIOS.length);

  protected pick(scenario: string, choice: TestKind): void {
    this.picked.update((p) => ({ ...p, [scenario]: choice }));
    const id = this.exerciseId();
    if (id && this.done()) this.progress.completeExercise(id);
  }

  protected reset(): void {
    this.picked.set({});
  }
}
