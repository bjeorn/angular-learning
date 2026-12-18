import { Component, debounced, inject, input, resource, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ProgressService } from '../../../../../../core/progress/progress';

/** Hur länge den låtsade servern tar på sig att svara. */
export const SERVER_MS = 500;

/** Väntetiden för `debounced()` i laborationen. */
export const DEBOUNCE_MS = 300;

/** Kortaste sökordet som räknas för målet. */
export const GOAL_LENGTH = 5;

const ORD = [
  'ananas',
  'angular',
  'apelsin',
  'aprikos',
  'banan',
  'björnbär',
  'blåbär',
  'citron',
  'clementin',
  'druva',
  'fikon',
  'granatäpple',
  'grapefrukt',
  'hallon',
  'kiwi',
  'körsbär',
  'lingon',
  'mango',
  'melon',
  'persika',
  'plommon',
  'päron',
  'signal',
  'smultron',
  'äpple',
];

export interface Anrop {
  readonly id: number;
  readonly q: string;
  readonly state: 'pågår' | 'avbrutet' | 'klart';
}

/**
 * Laboration: en sökning med `resource()` mot en låtsad server. Loggen visar varje anrop och om
 * det avbröts. Övningen är klar när ett sökord på minst fem tecken bara gav ett anrop.
 */
@Component({
  selector: 'app-search-lab',
  imports: [MatIconModule, MatSlideToggleModule],
  template: `
    <div class="controls">
      <label class="query">
        Sök frukt
        <input
          type="search"
          autocomplete="off"
          [value]="query()"
          (input)="setQuery($any($event.target).value)"
        />
      </label>
      <mat-slide-toggle [checked]="useDebounce()" (change)="setDebounce($event.checked)">
        debounced({{ debounceMs }})
      </mat-slide-toggle>
    </div>

    <div class="layout">
      <section aria-label="Resultat">
        <p class="status">
          <code>status()</code>: <strong>{{ results.status() }}</strong>
          @if (results.isLoading()) {
            <span class="spinner" aria-hidden="true"></span>
          }
        </p>
        @if (results.hasValue()) {
          <ul class="hits">
            @for (hit of results.value(); track hit) {
              <li>{{ hit }}</li>
            } @empty {
              <li class="empty">Inga träffar</li>
            }
          </ul>
        } @else if (results.status() === 'idle') {
          <p class="empty">Skriv något för att söka.</p>
        }
      </section>

      <section aria-label="Anrop till servern">
        <p class="count">
          Anrop för det här sökordet: <strong>{{ log().length }}</strong>
        </p>
        <ol class="log">
          @for (anrop of log(); track anrop.id) {
            <li [class]="stateClass(anrop.state)">
              <code>'{{ anrop.q }}'</code> {{ anrop.state }}
            </li>
          }
        </ol>
      </section>
    </div>

    @if (goalReached()) {
      <p class="goal" role="status">
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Ett sökord, ett anrop. Utan debounce startar varje tangenttryck ett nytt anrop, och
          <code>resource()</code> avbryter det förra via <code>abortSignal</code>.
        </span>
      </p>
    }
  `,
  styles: `
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: end;
      gap: 16px;
    }
    .query {
      display: grid;
      gap: 4px;
      font-weight: 500;
      flex: 1 1 220px;
    }
    input {
      font: inherit;
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid var(--mat-sys-outline);
      background: var(--mat-sys-surface);
      color: var(--mat-sys-on-surface);
    }
    .layout {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
      margin-top: 12px;
    }
    section {
      padding: 12px;
      border-radius: 16px;
      background: var(--mat-sys-surface-container);
      min-height: 140px;
    }
    .status,
    .count {
      margin: 0 0 8px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .spinner {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 2px solid var(--mat-sys-primary);
      border-right-color: transparent;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
    .hits,
    .log {
      margin: 0;
      padding-left: 20px;
    }
    .empty {
      color: var(--mat-sys-on-surface-variant);
    }
    .log li.avbrutet {
      color: var(--mat-sys-error);
      text-decoration: line-through;
    }
    .log li.klart {
      color: var(--mat-sys-primary);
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
export class SearchLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly debounceMs = DEBOUNCE_MS;
  protected readonly query = signal('');
  protected readonly useDebounce = signal(false);
  private readonly debouncedQuery = debounced(this.query, DEBOUNCE_MS);

  protected readonly log = signal<readonly Anrop[]>([]);
  protected readonly goalReached = signal(false);
  private nextId = 1;

  protected readonly results = resource({
    params: () => {
      const q = this.useDebounce() ? this.debouncedQuery.value() : this.query();
      return q?.trim() || undefined;
    },
    loader: ({ params: q, abortSignal }) => this.sok(q, abortSignal),
  });

  protected setQuery(value: string): void {
    // Ett nytt sökord från början nollställer loggen.
    if (value.trim().length <= 1) this.log.set([]);
    this.query.set(value);
  }

  protected setDebounce(on: boolean): void {
    this.useDebounce.set(on);
    this.log.set([]);
  }

  protected stateClass(state: Anrop['state']): string {
    return state === 'pågår' ? 'pending' : state;
  }

  /** Den låtsade servern: svarar efter {@link SERVER_MS} ms om anropet inte avbryts. */
  private sok(q: string, abortSignal: AbortSignal): Promise<string[]> {
    const id = this.nextId++;
    this.log.update((log) => [...log, { id, q, state: 'pågår' }]);
    const mark = (state: Anrop['state']) =>
      this.log.update((log) => log.map((a) => (a.id === id ? { ...a, state } : a)));

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        mark('klart');
        this.checkGoal(q);
        resolve(ORD.filter((ord) => ord.includes(q.toLowerCase())));
      }, SERVER_MS);
      abortSignal.addEventListener('abort', () => {
        clearTimeout(timer);
        mark('avbrutet');
        reject(abortSignal.reason);
      });
    });
  }

  private checkGoal(q: string): void {
    // Målet gäller debounce: att klistra in ett helt ord ger också ett enda anrop.
    if (!this.useDebounce() || q.length < GOAL_LENGTH || this.log().length !== 1) return;
    this.goalReached.set(true);
    const id = this.exerciseId();
    if (id) this.progress.completeExercise(id);
  }
}
