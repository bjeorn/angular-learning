import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { ProgressService } from '../../../../../../core/progress/progress';

export interface InputQuestion {
  /** Inputens namn i komponenten. */
  readonly name: string;
  readonly options: readonly string[];
  readonly correct: string;
  readonly why: string;
}

export interface BindingCase {
  readonly id: string;
  readonly title: string;
  /** Route-konfiguration och inställningar, som kod. */
  readonly config: string;
  /** URL:en, eller navigeringarna i ordning. */
  readonly url: string;
  readonly inputs: readonly InputQuestion[];
}

export const CASES: readonly BindingCase[] = [
  {
    id: 'prioritet',
    title: 'Samma namn på flera ställen',
    config: `withComponentInputBinding()

{
  path: 'produkter/:id',
  component: Produkt,
  data: { sidtyp: 'produkt' },
}`,
    url: '/produkter/42?id=9&flik=recensioner&sidtyp=kampanj',
    inputs: [
      {
        name: 'id',
        options: ["'42'", "'9'", 'undefined'],
        correct: "'42'",
        why: 'Parametrar i vägen går före query-parametrar.',
      },
      {
        name: 'flik',
        options: ["'recensioner'", 'undefined'],
        correct: "'recensioner'",
        why: 'Query-parametrar binds också, när inget annat har samma namn.',
      },
      {
        name: 'sidtyp',
        options: ["'produkt'", "'kampanj'", 'undefined'],
        correct: "'produkt'",
        why: 'Routens data går före både vägens parametrar och query-parametrar.',
      },
    ],
  },
  {
    id: 'arv',
    title: 'Förälderns parameter i barnet',
    config: `withComponentInputBinding()

{
  path: ':projektId',
  component: ProjektLayout,
  children: [{ path: 'uppgifter/:uppgiftId', component: Uppgift }],
}`,
    url: '/p7/uppgifter/3',
    inputs: [
      {
        name: 'projektId',
        options: ["'p7'", "'3'", 'undefined'],
        correct: "'p7'",
        why:
          "Sedan Angular 22 är paramsInheritanceStrategy 'always' som standard, så barnet " +
          'ärver förälderns parametrar.',
      },
    ],
  },
  {
    id: 'empty-only',
    title: 'Det gamla arvet',
    config: `withComponentInputBinding(),
withRouterConfig({ paramsInheritanceStrategy: 'emptyOnly' })

{
  path: ':projektId',
  component: ProjektLayout,
  children: [{ path: 'uppgifter/:uppgiftId', component: Uppgift }],
}`,
    url: '/p7/uppgifter/3',
    inputs: [
      {
        name: 'projektId',
        options: ["'p7'", "'3'", 'undefined'],
        correct: 'undefined',
        why:
          "Med 'emptyOnly' ärver barnet bara om det självt har tom path eller om föräldern " +
          'saknar komponent. Här har föräldern en komponent.',
      },
    ],
  },
  {
    id: 'saknas',
    title: 'En query-parameter som saknas',
    config: `withComponentInputBinding()

// I Produktlista
readonly sortering = input('namn');`,
    url: '/produkter',
    inputs: [
      {
        name: 'sortering',
        options: ["'namn'", 'undefined', "''"],
        correct: 'undefined',
        why:
          "Med standardinställningen 'alwaysUndefined' sätter routern undefined på varje " +
          'input som inte matchar något, och standardvärdet skrivs över.',
      },
    ],
  },
  {
    id: 'stale',
    title: 'undefinedIfStale',
    config: `withComponentInputBinding({ unmatchedInputBehavior: 'undefinedIfStale' })

// I Produktlista
readonly sortering = input('namn');
readonly vy = input('lista');`,
    url: '/produkter?sortering=pris, sedan /produkter',
    inputs: [
      {
        name: 'sortering',
        options: ["'namn'", "'pris'", 'undefined'],
        correct: 'undefined',
        why:
          'Routern har satt sortering medan komponenten visats. När parametern försvinner får ' +
          'inputen undefined, så att inget gammalt värde ligger kvar.',
      },
      {
        name: 'vy',
        options: ["'lista'", 'undefined'],
        correct: "'lista'",
        why: 'Routern har aldrig satt vy, så inputen behåller sitt standardvärde.',
      },
    ],
  },
];

const QUESTIONS = CASES.flatMap((c) => c.inputs.map((q) => ({ key: `${c.id}.${q.name}`, q })));

/**
 * Laboration: förutsäg vilka värden routern sätter på komponentens inputs med
 * `withComponentInputBinding()`. Övningen är klar när alla svar är rätt.
 */
@Component({
  selector: 'app-input-binding-lab',
  imports: [MatButtonModule, MatIconModule, MatRadioModule],
  template: `
    @for (c of cases; track c.id; let i = $index) {
      <section [attr.aria-labelledby]="'fall-' + c.id">
        <h4 [id]="'fall-' + c.id">{{ i + 1 }}. {{ c.title }}</h4>
        <pre><code>{{ c.config }}</code></pre>
        <p class="url">
          <span>URL:</span> <code>{{ c.url }}</code>
        </p>
        @for (q of c.inputs; track q.name) {
          <fieldset>
            <legend>
              Värdet på <code>{{ q.name }}</code>
            </legend>
            <mat-radio-group
              [attr.aria-label]="'Fall ' + (i + 1) + ', värdet på ' + q.name"
              [value]="answers()[c.id + '.' + q.name] ?? null"
              (change)="answer(c.id + '.' + q.name, $event.value)"
            >
              @for (option of q.options; track option) {
                <mat-radio-button [value]="option"
                  ><code>{{ option }}</code></mat-radio-button
                >
              }
            </mat-radio-group>
            @if (answers()[c.id + '.' + q.name]; as picked) {
              <p class="feedback" [class.wrong]="picked !== q.correct">
                <mat-icon aria-hidden="true">{{
                  picked === q.correct ? 'check_circle' : 'cancel'
                }}</mat-icon>
                <span>
                  @if (picked === q.correct) {
                    <strong>Rätt.</strong> {{ q.why }}
                  } @else {
                    <strong>Inte riktigt.</strong> Läs konfigurationen och URL:en en gång till.
                  }
                </span>
              </p>
            }
          </fieldset>
        }
      </section>
    }

    <div class="actions">
      <button matButton type="button" (click)="reset()">Börja om</button>
    </div>

    <p class="goal" role="status">
      @if (done()) {
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Alla rätt. Data går före vägens parametrar, som går före query-parametrar. Barn ärver
          förälderns parametrar, och en input utan matchning får <code>undefined</code> om du inte
          väljer <code>'undefinedIfStale'</code>.
        </span>
      } @else {
        <span>{{ correctCount() }} av {{ total }} rätt.</span>
      }
    </p>
  `,
  styles: `
    section {
      margin-top: 16px;
    }
    h4 {
      margin: 0 0 4px;
    }
    pre {
      overflow-x: auto;
      margin: 4px 0;
      padding: 8px 12px;
      border-radius: 8px;
      background: var(--mat-sys-surface-container);
    }
    .url {
      margin: 4px 0;
      code {
        word-break: break-all;
      }
    }
    fieldset {
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 12px;
      margin: 8px 0 0;
      padding: 4px 8px 8px;
    }
    legend {
      font-weight: 500;
      padding: 0 4px;
    }
    mat-radio-group {
      display: flex;
      flex-wrap: wrap;
      column-gap: 8px;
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
export class InputBindingLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly cases = CASES;
  protected readonly total = QUESTIONS.length;
  protected readonly answers = signal<Readonly<Record<string, string>>>({});

  protected readonly correctCount = computed(
    () => QUESTIONS.filter(({ key, q }) => this.answers()[key] === q.correct).length,
  );
  protected readonly done = computed(() => this.correctCount() === QUESTIONS.length);

  protected answer(key: string, value: string): void {
    this.answers.update((a) => ({ ...a, [key]: value }));
    const id = this.exerciseId();
    if (id && this.done()) this.progress.completeExercise(id);
  }

  protected reset(): void {
    this.answers.set({});
  }
}
