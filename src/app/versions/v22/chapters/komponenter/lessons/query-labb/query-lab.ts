import {
  afterNextRender,
  Component,
  computed,
  contentChild,
  contentChildren,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  Signal,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';

/** Ett element som queries kan hitta. */
@Component({
  selector: 'app-query-item',
  template: `{{ label() }}`,
  styles: `
    :host {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 8px;
      background: var(--mat-sys-secondary-container);
      color: var(--mat-sys-on-secondary-container);
    }
  `,
})
export class QueryItem {
  readonly label = input.required<string>();
}

/** Komponenten med fyra riktiga content-queries. Laborationen läser deras resultat. */
@Component({
  selector: 'app-query-box',
  template: `<ng-content />`,
  styles: `
    :host {
      display: block;
      padding: 8px;
      border: 1px dashed var(--mat-sys-outline);
      border-radius: 8px;
    }
  `,
})
export class QueryBox {
  readonly children = contentChildren(QueryItem);
  readonly descendants = contentChildren(QueryItem, { descendants: true });
  readonly first = contentChild(QueryItem);
  readonly firstDirect = contentChild(QueryItem, { descendants: false });
}

export type QueryName = 'children' | 'descendants' | 'first' | 'firstDirect';

export interface QueryRound {
  readonly scenario: 1 | 2;
  readonly query: QueryName;
  readonly code: string;
  readonly options: readonly string[];
  readonly explanation: string;
  readonly hint: string;
}

export const QUERY_ROUNDS: readonly QueryRound[] = [
  {
    scenario: 1,
    query: 'children',
    code: 'contentChildren(QueryItem)',
    options: ['[A]', '[A, B]', '[]'],
    explanation:
      'contentChildren hittar bara direkta barn som standard. B ligger inuti en div och räknas inte.',
    hint: 'Hur djupt söker contentChildren om du inte anger något?',
  },
  {
    scenario: 1,
    query: 'descendants',
    code: 'contentChildren(QueryItem, { descendants: true })',
    options: ['[A]', '[A, B]', '[]'],
    explanation:
      'Med descendants: true söker queryn i alla ättlingar i samma mall, även inuti div:en.',
    hint: 'Vad ändrar descendants: true?',
  },
  {
    scenario: 2,
    query: 'first',
    code: 'contentChild(QueryItem)',
    options: ['C', 'undefined', 'Ett fel'],
    explanation:
      'contentChild söker i ättlingar som standard, till skillnad från contentChildren. Därför ' +
      'hittas C trots div:en.',
    hint: 'Singular och plural har olika standardvärde för descendants.',
  },
  {
    scenario: 2,
    query: 'firstDirect',
    code: 'contentChild(QueryItem, { descendants: false })',
    options: ['C', 'undefined', 'Ett fel'],
    explanation:
      'Med descendants: false räknas bara direkta barn. Det finns inget, och en query utan ' +
      '.required ger då undefined i stället för ett fel.',
    hint:
      'Är C ett direkt barn till app-query-box? Och vad ger en query utan .required när inget ' +
      'hittas?',
  },
];

/** Gör om ett query-resultat till samma text som svarsalternativen. */
export function describeResult(result: QueryItem | readonly QueryItem[] | undefined): string {
  if (result === undefined) return 'undefined';
  if (result instanceof QueryItem) return result.label();
  return `[${result.map((item) => item.label()).join(', ')}]`;
}

/**
 * Övning: läsaren förutsäger vad en content-query hittar. Svaret jämförs med resultatet från
 * riktiga queries i `QueryBox`, så det är Angular som avgör vad som är rätt.
 */
@Component({
  selector: 'app-query-lab',
  imports: [MatButtonModule, MatIconModule, QueryBox, QueryItem],
  template: `
    <div class="scenarios">
      <section [class.current]="round().scenario === 1">
        <h4>Scenario 1</h4>
        <pre class="code"><code>{{ markup1 }}</code></pre>
        <app-query-box #box1>
          <app-query-item label="A" />
          <div class="wrapper">
            <app-query-item label="B" />
          </div>
        </app-query-box>
      </section>
      <section [class.current]="round().scenario === 2">
        <h4>Scenario 2</h4>
        <pre class="code"><code>{{ markup2 }}</code></pre>
        <app-query-box #box2>
          <div class="wrapper">
            <app-query-item label="C" />
          </div>
        </app-query-box>
      </section>
    </div>

    <div class="head">
      <h4 #heading tabindex="-1">Fråga {{ index() + 1 }} av {{ rounds.length }}</h4>
      <span>Rätt: {{ solved() }} av {{ rounds.length }}</span>
    </div>
    <p [id]="questionId">
      I scenario {{ round().scenario }}: vad ger <code>{{ round().code }}</code>?
    </p>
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
          <span class="right">Rätt, Angular ger {{ actual() }}.</span>
          {{ round().explanation }}
        }
        @case ('wrong') {
          <span class="wrong">Inte riktigt, Angular ger inte {{ choice() }}.</span>
          {{ round().hint }} Välj ett annat svar.
        }
      }
    </p>

    <div class="nav">
      <button matButton type="button" [disabled]="index() === 0" (click)="go(-1)">
        Föregående fråga
      </button>
      <button matButton type="button" [disabled]="index() === rounds.length - 1" (click)="go(1)">
        Nästa fråga
      </button>
      <button matButton type="button" (click)="reset()">Börja om</button>
    </div>

    <div role="status">
      @if (allSolved()) {
        <p class="goal">
          <mat-icon aria-hidden="true">check_circle</mat-icon>
          <span>
            Alla rätt! <code>contentChild</code> söker i ättlingar som standard,
            <code>contentChildren</code> bara bland direkta barn.
          </span>
        </p>
      }
    </div>
  `,
  styles: `
    .scenarios {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 16px;
    }
    section {
      padding: 12px;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 12px;
    }
    section.current {
      border: 2px solid var(--mat-sys-primary);
    }
    h4 {
      margin: 0 0 8px;
    }
    .code {
      margin: 0 0 8px;
      padding: 8px;
      border-radius: 8px;
      background: var(--mat-sys-surface-container);
      overflow-x: auto;
    }
    .wrapper {
      margin-top: 6px;
      padding: 6px;
      border: 1px dotted var(--mat-sys-outline-variant);
      border-radius: 6px;
    }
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
export class QueryLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  protected readonly rounds = QUERY_ROUNDS;
  protected readonly markup1 = [
    '<app-query-box>',
    '  <app-query-item label="A" />',
    '  <div>',
    '    <app-query-item label="B" />',
    '  </div>',
    '</app-query-box>',
  ].join('\n');
  protected readonly markup2 = [
    '<app-query-box>',
    '  <div>',
    '    <app-query-item label="C" />',
    '  </div>',
    '</app-query-box>',
  ].join('\n');
  protected readonly questionId = `query-lab-question-${nextId++}`;
  protected readonly index = signal(0);
  private readonly chosen = signal<readonly (string | null)[]>(QUERY_ROUNDS.map(() => null));
  private readonly solvedRounds = signal<ReadonlySet<number>>(new Set());

  private readonly box1 = viewChild.required<QueryBox>('box1');
  private readonly box2 = viewChild.required<QueryBox>('box2');
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private readonly progress = inject(ProgressService);
  private readonly injector = inject(Injector);

  protected readonly round = computed(() => QUERY_ROUNDS[this.index()]);
  protected readonly choice = computed(() => this.chosen()[this.index()]);
  /** Vad den riktiga queryn i scenariots `QueryBox` ger just nu. */
  protected readonly actual = computed(() => this.resultOf(this.round()));
  protected readonly status = computed(() => {
    const choice = this.choice();
    if (choice === null) return 'unanswered';
    return choice === this.actual() ? 'right' : 'wrong';
  });
  protected readonly solved = computed(() => this.solvedRounds().size);
  protected readonly allSolved = computed(() => this.solved() === QUERY_ROUNDS.length);

  protected choose(option: string): void {
    const i = this.index();
    this.chosen.update((list) => list.map((value, j) => (j === i ? option : value)));
    if (option !== this.actual()) return;
    this.solvedRounds.update((set) => new Set(set).add(i));
    if (this.allSolved()) {
      const id = this.exerciseId();
      if (id) this.progress.completeExercise(id);
    }
  }

  protected go(step: number): void {
    this.index.update((i) => Math.min(QUERY_ROUNDS.length - 1, Math.max(0, i + step)));
    this.focusHeading();
  }

  protected reset(): void {
    this.index.set(0);
    this.chosen.set(QUERY_ROUNDS.map(() => null));
    this.solvedRounds.set(new Set());
    this.focusHeading();
  }

  /** Resultatet av rundans query, läst från den riktiga komponenten. */
  resultOf(round: QueryRound): string {
    const box = round.scenario === 1 ? this.box1() : this.box2();
    const query: Signal<QueryItem | readonly QueryItem[] | undefined> = box[round.query];
    return describeResult(query());
  }

  private focusHeading(): void {
    afterNextRender(() => this.heading().nativeElement.focus(), { injector: this.injector });
  }
}

let nextId = 0;
