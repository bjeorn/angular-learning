import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { ProgressService } from '../../../../../../core/progress/progress';

/** Sätten att göra en tjänst tillgänglig som laborationen låter användaren välja mellan. */
export type ServiceChoice = 'service' | 'lokal' | 'async' | 'injectable';

export const CHOICES: readonly { readonly id: ServiceChoice; readonly code: string }[] = [
  { id: 'service', code: '@Service()' },
  { id: 'lokal', code: '@Service({ autoProvided: false }) + providers i komponenten' },
  { id: 'async', code: '@Service() + injectAsync() där den används' },
  { id: 'injectable', code: "@Injectable({ providedIn: 'root' })" },
];

export interface Scenario {
  readonly id: string;
  readonly text: string;
  readonly correct: ServiceChoice;
  /** Vad som händer med varje val, i den här situationen. */
  readonly why: Readonly<Record<ServiceChoice, string>>;
}

export const SCENARIOS: readonly Scenario[] = [
  {
    id: 'korg',
    text: 'En varukorg. Alla sidor i appen ska se samma innehåll.',
    correct: 'service',
    why: {
      service: 'En instans i roten, som alla delar. Det vanligaste fallet.',
      lokal: 'Varje komponent med providers får en egen korg, så sidorna ser olika innehåll.',
      async: 'Fungerar, men korgen är liten och behövs direkt. Ingen vinst med en egen fil.',
      injectable: 'Fungerar, men @Service() är kortare och räcker när tjänsten använder inject().',
    },
  },
  {
    id: 'utkast',
    text:
      'Ett utkast i en redigeringsvy. Användaren kan ha två vyer öppna, och de får inte dela ' +
      'utkast.',
    correct: 'lokal',
    why: {
      service: 'En enda instans i roten: de två vyerna skriver över varandras utkast.',
      lokal: 'Varje vy får en egen instans som delas med vyns barn.',
      async: 'Fortfarande en instans i roten, som delas av båda vyerna.',
      injectable: "providedIn: 'root' ger en instans som delas av båda vyerna.",
    },
  },
  {
    id: 'export',
    text:
      'En exportör som drar in ett stort Excel-bibliotek. Bara några få användare klickar ' +
      'någonsin på Exportera.',
    correct: 'async',
    why: {
      service: 'Biblioteket laddas med komponenten som använder tjänsten, för alla användare.',
      lokal: 'Biblioteket laddas ändå med komponenten, och varje komponent får en egen instans.',
      async: 'Bundlern lägger tjänsten och biblioteket i en egen fil som hämtas först vid behov.',
      injectable: 'Biblioteket laddas med komponenten, även för dem som aldrig exporterar.',
    },
  },
  {
    id: 'aldre',
    text:
      'En befintlig tjänst som tar HttpClient som parameter i konstruktorn. Du vill inte ' +
      'skriva om den nu.',
    correct: 'injectable',
    why: {
      service: '@Service stöder inte konstruktorinjektion. Bygget stoppar med NG2028.',
      lokal: '@Service stöder inte konstruktorinjektion, var den än ligger.',
      async: 'injectAsync() ändrar inte att @Service saknar stöd för konstruktorinjektion.',
      injectable: '@Injectable stöder fortfarande konstruktorinjektion.',
    },
  },
];

/**
 * Laboration: välj hur en tjänst ska tillhandahållas i fyra situationer. Övningen är klar när
 * alla fyra val är rätt.
 */
@Component({
  selector: 'app-service-choice-lab',
  imports: [MatButtonModule, MatIconModule, MatRadioModule],
  template: `
    @for (scenario of scenarios; track scenario.id; let i = $index) {
      <fieldset>
        <legend>{{ i + 1 }}. {{ scenario.text }}</legend>
        <mat-radio-group
          [attr.aria-label]="'Situation ' + (i + 1)"
          [value]="picked()[scenario.id] ?? null"
          (change)="pick(scenario.id, $event.value)"
        >
          @for (choice of choices; track choice.id) {
            <mat-radio-button [value]="choice.id"
              ><code>{{ choice.code }}</code></mat-radio-button
            >
          }
        </mat-radio-group>
        @if (picked()[scenario.id]; as choice) {
          <p class="feedback" [class.wrong]="choice !== scenario.correct">
            <mat-icon aria-hidden="true">{{
              choice === scenario.correct ? 'check_circle' : 'cancel'
            }}</mat-icon>
            <span>
              <strong>{{ choice === scenario.correct ? 'Rätt.' : 'Inte det bästa valet.' }}</strong>
              {{ scenario.why[choice] }}
            </span>
          </p>
        }
      </fieldset>
    }

    <div class="actions">
      <button matButton type="button" (click)="reset()">Börja om</button>
    </div>

    <p class="goal" role="status">
      @if (done()) {
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Alla fyra rätt. <code>&#64;Service()</code> är standardvalet, <code>providers</code> ger
          en instans per vy, <code>injectAsync()</code> skjuter upp laddningen och
          <code>&#64;Injectable</code> behövs för konstruktorinjektion.
        </span>
      } @else {
        <span>{{ correctCount() }} av {{ scenarios.length }} rätt.</span>
      }
    </p>
  `,
  styles: `
    fieldset {
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 12px;
      margin: 12px 0 0;
      padding: 4px 8px 8px;
    }
    legend {
      font-weight: 500;
      padding: 0 4px;
    }
    mat-radio-group {
      display: flex;
      flex-direction: column;
    }
    code {
      word-break: break-word;
    }
    .feedback,
    .goal {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      margin: 4px 0 0;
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
export class ServiceChoiceLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly scenarios = SCENARIOS;
  protected readonly choices = CHOICES;
  protected readonly picked = signal<Readonly<Record<string, ServiceChoice>>>({});

  protected readonly correctCount = computed(
    () => SCENARIOS.filter((s) => this.picked()[s.id] === s.correct).length,
  );
  protected readonly done = computed(() => this.correctCount() === SCENARIOS.length);

  protected pick(scenario: string, choice: ServiceChoice): void {
    this.picked.update((p) => ({ ...p, [scenario]: choice }));
    const id = this.exerciseId();
    if (id && this.done()) this.progress.completeExercise(id);
  }

  protected reset(): void {
    this.picked.set({});
  }
}
