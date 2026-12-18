import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';

/** Ett uttryck att förutsäga: mallen, komponentens värden och vad mallen visar. */
export interface ExpressionRound {
  readonly code: string;
  readonly context: string;
  readonly options: readonly string[];
  readonly answer: string;
  /** Visas när läsaren svarat rätt. */
  readonly explanation: string;
  /** Visas när läsaren svarat fel. */
  readonly hint: string;
}

export const ROUNDS: readonly ExpressionRound[] = [
  {
    code: `{{ user?.name ?? 'Okänd' }}`,
    context: 'user = null',
    options: ['Okänd', 'null', 'en tom text'],
    answer: 'Okänd',
    explanation:
      '?. ger undefined när user är null, och ?? väljer värdet till höger för både null och undefined.',
    hint: 'Vad ger ?. när user är null, och vilka värden ersätter ?? ?',
  },
  {
    code: `{{ user?.address === null ? 'Saknas' : 'Finns' }}`,
    context: 'user = null',
    options: ['Saknas', 'Finns'],
    answer: 'Finns',
    explanation:
      'Sedan Angular 22 ger user?.address undefined, inte null. undefined === null är falskt, ' +
      'så mallen visar fel text. Före Angular 22 hade svaret varit Saknas.',
    hint: 'I Angular 22 följer ?. JavaScript. Är undefined === null sant?',
  },
  {
    code: `{{ user?.address == null ? 'Saknas' : 'Finns' }}`,
    context: 'user = null',
    options: ['Saknas', 'Finns'],
    answer: 'Saknas',
    explanation:
      '== null är sant för både null och undefined, så jämförelsen fungerar före och efter ' +
      'Angular 22.',
    hint: 'Jämförelsen använder == och inte ===.',
  },
  {
    code: `{{ paid ? 'Betald' : 'Obetald' | uppercase }}`,
    context: 'paid = true',
    options: ['Betald', 'BETALD', 'Ett kompileringsfel'],
    answer: 'Betald',
    explanation:
      "Pipen binder hårdare än ?:, så bara 'Obetald' går genom uppercase. Skriv " +
      "(paid ? 'Betald' : 'Obetald') | uppercase för att få versaler i båda fallen.",
    hint: 'Vilken del av uttrycket går genom pipen: hela ?: eller bara en del?',
  },
  {
    code: `{{ items.filter((i) => i.done).length }}`,
    context: 'items = [{ done: true }, { done: false }, { done: true }]',
    options: ['2', '3', 'Ett kompileringsfel'],
    answer: '2',
    explanation:
      'Sedan Angular 21.2 får ett malluttryck innehålla pilfunktioner med ett uttryck som kropp. ' +
      'Två av tre element är klara.',
    hint: 'Pilfunktioner med ett uttryck som kropp är tillåtna i mallen sedan Angular 21.2.',
  },
  {
    code: `{{ items.map((i) => i.name | uppercase) }}`,
    context: "items = [{ name: 'Äpple' }, { name: 'Banan' }]",
    options: ['ÄPPLE,BANAN', 'Äpple,Banan', 'Ett kompileringsfel'],
    answer: 'Ett kompileringsfel',
    explanation:
      'En pipe får inte stå inuti en pilfunktion. Gör om värdena i en computed i klassen i ' +
      'stället, eller skicka pilfunktionen som argument till en pipe.',
    hint: 'Pilfunktionen i sig är tillåten. Titta på vad som står i dess kropp.',
  },
];

type Status = 'unanswered' | 'wrong' | 'right';

/**
 * Övning: läsaren ser ett malluttryck och komponentens värden och väljer vad mallen visar.
 * Varje svar får en förklaring. Övningen är klar när alla uttryck har fått rätt svar.
 */
@Component({
  selector: 'app-expression-lab',
  imports: [MatButtonModule, MatIconModule],
  template: `
    <div class="head">
      <h4 #heading tabindex="-1">Uttryck {{ index() + 1 }} av {{ rounds.length }}</h4>
      <span class="score">Rätt: {{ solved() }} av {{ rounds.length }}</span>
    </div>
    <p class="context">
      Komponenten har <code>{{ round().context }}</code>
    </p>
    <pre class="code"><code>{{ round().code }}</code></pre>

    <p [id]="questionId">Vad visar mallen?</p>
    <div class="options" role="group" [attr.aria-labelledby]="questionId">
      @for (option of round().options; track option) {
        <button
          matButton="tonal"
          type="button"
          [attr.aria-pressed]="choice() === option"
          (click)="choose(option)"
        >
          {{ option }}
        </button>
      }
    </div>

    <p class="feedback" role="status">
      @switch (status()) {
        @case ('right') {
          <span class="right">Rätt: mallen visar {{ round().answer }}.</span>
          {{ round().explanation }}
        }
        @case ('wrong') {
          <span class="wrong">Inte riktigt, mallen visar inte {{ choice() }}.</span>
          {{ round().hint }} Välj ett annat svar.
        }
      }
    </p>

    <div class="nav">
      <button matButton type="button" [disabled]="index() === 0" (click)="go(-1)">
        Föregående uttryck
      </button>
      <button matButton type="button" [disabled]="index() === rounds.length - 1" (click)="go(1)">
        Nästa uttryck
      </button>
      <button matButton type="button" (click)="reset()">Börja om</button>
    </div>

    <div role="status">
      @if (allSolved()) {
        <p class="goal">
          <mat-icon aria-hidden="true">check_circle</mat-icon>
          <span>
            Alla uttryck rätt! Kom ihåg: <code>?.</code> ger <code>undefined</code>, jämför med
            <code>== null</code> eller använd <code>??</code>, och sätt parenteser runt
            <code>?:</code> före en pipe.
          </span>
        </p>
      }
    </div>
  `,
  styles: `
    .head {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      h4 {
        margin: 0;
      }
    }
    .score {
      font-size: 0.9em;
    }
    .code {
      padding: 12px;
      border-radius: 8px;
      background: var(--mat-sys-surface-container);
      overflow-x: auto;
    }
    .options,
    .nav {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .options button[aria-pressed='true'] {
      outline: 2px solid var(--mat-sys-primary);
      outline-offset: 2px;
    }
    .feedback {
      min-height: 3em;
    }
    .right {
      font-weight: 600;
      color: var(--mat-sys-primary);
    }
    .wrong {
      font-weight: 600;
      color: var(--mat-sys-error);
    }
    .goal {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      mat-icon {
        color: var(--mat-sys-primary);
      }
    }
  `,
})
export class ExpressionLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  protected readonly rounds = ROUNDS;
  protected readonly questionId = `expression-lab-question-${nextId++}`;
  protected readonly index = signal(0);
  /** Senast valda svar per uttryck. */
  private readonly chosen = signal<readonly (string | null)[]>(ROUNDS.map(() => null));
  /** Uttryck som någon gång fått rätt svar. Ett löst uttryck förblir löst. */
  private readonly solvedRounds = signal<ReadonlySet<number>>(new Set());

  protected readonly round = computed(() => ROUNDS[this.index()]);
  protected readonly choice = computed(() => this.chosen()[this.index()]);
  protected readonly status = computed<Status>(() => {
    const choice = this.choice();
    if (choice === null) return 'unanswered';
    return choice === this.round().answer ? 'right' : 'wrong';
  });
  protected readonly solved = computed(() => this.solvedRounds().size);
  protected readonly allSolved = computed(() => this.solved() === ROUNDS.length);

  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private readonly progress = inject(ProgressService);
  private readonly injector = inject(Injector);

  protected choose(option: string): void {
    const i = this.index();
    this.chosen.update((list) => list.map((value, j) => (j === i ? option : value)));
    if (option !== ROUNDS[i].answer) return;
    this.solvedRounds.update((set) => new Set(set).add(i));
    if (this.allSolved()) {
      const id = this.exerciseId();
      if (id) this.progress.completeExercise(id);
    }
  }

  protected go(step: number): void {
    this.index.update((i) => Math.min(ROUNDS.length - 1, Math.max(0, i + step)));
    this.focusHeading();
  }

  protected reset(): void {
    this.index.set(0);
    this.chosen.set(ROUNDS.map(() => null));
    this.solvedRounds.set(new Set());
    this.focusHeading();
  }

  /** Flyttar fokus till rubriken så att tangentbords- och skärmläsaranvändare hör det nya uttrycket. */
  private focusHeading(): void {
    afterNextRender(() => this.heading().nativeElement.focus(), { injector: this.injector });
  }
}

let nextId = 0;
