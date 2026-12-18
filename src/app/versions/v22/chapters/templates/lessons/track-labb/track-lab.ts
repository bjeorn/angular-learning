import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  inject,
  Injectable,
  Injector,
  input,
  Signal,
  signal,
  untracked,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';

export interface Fruit {
  readonly id: number;
  readonly name: string;
}

/** Hur en kolumn spårar sina rader: `track item.id`, `track $index` eller `track item`. */
export type TrackMode = 'id' | 'index' | 'identity';

const START: readonly Fruit[] = [
  { id: 1, name: 'Äpple' },
  { id: 2, name: 'Banan' },
  { id: 3, name: 'Citron' },
];

const MORE = ['Druva', 'Fikon', 'Kiwi', 'Mango', 'Päron', 'Plommon', 'Hallon'];

/** Tillståndet som alla tre kolumnerna delar: listan och hur många ändringar som gjorts. */
@Injectable()
export class TrackLabState {
  readonly items = signal<readonly Fruit[]>(START);
  /** Räknas upp vid varje ändring, så att raderna kan se om de skapades i den senaste. */
  readonly generation = signal(0);
  readonly lastChange = signal('');
  readonly rows = new Set<TrackRow>();

  private nextId = START.length + 1;

  prepend(): void {
    const name = MORE[(this.nextId - START.length - 1) % MORE.length];
    this.change(`Lade till ${name} först`, (items) => [{ id: this.nextId++, name }, ...items]);
  }

  removeFirst(): void {
    this.change('Tog bort första raden', (items) => items.slice(1));
  }

  reverse(): void {
    this.change('Vände ordningen', (items) => [...items].reverse());
  }

  /** Samma data som nya objekt, som när en lista hämtas på nytt från servern. */
  reload(): void {
    this.change('Hämtade listan på nytt (nya objekt, samma id)', (items) =>
      items.map((item) => ({ ...item })),
    );
  }

  reset(): void {
    this.change('Började om', () => START.map((item) => ({ ...item })));
  }

  private change(label: string, next: (items: readonly Fruit[]) => readonly Fruit[]): void {
    this.items.update(next);
    this.generation.update((g) => g + 1);
    this.lastChange.set(label);
  }
}

/** Per kolumn: spårningssättet och hur många rader (komponenter) som har skapats. */
@Injectable()
export class ColumnState {
  mode!: Signal<TrackMode>;
  readonly created = signal(0);
}

/** En rad. Anteckningen är radens eget tillstånd, precis som text i ett `<input>`. */
@Component({
  selector: 'app-track-row',
  template: `
    <span class="node" title="Komponentinstansens nummer">#{{ node }}</span>
    <span class="name">{{ item().name }}</span>
    <input
      [attr.aria-label]="'Anteckning för ' + item().name + ', rad ' + node"
      placeholder="anteckning"
      [value]="note()"
      (input)="write($any($event.target).value)"
    />
    @if (fresh()) {
      <span class="badge">ny</span>
    }
    @if (mismatch()) {
      <span class="wrong" role="status">skrevs för {{ noteFor()?.name }}</span>
    }
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 2.5em 4.5em minmax(5em, 1fr) auto;
      align-items: center;
      gap: 6px;
      padding: 4px 6px;
      border-radius: 8px;
      border: 1px solid var(--mat-sys-outline-variant);
    }
    :host.fresh {
      background: var(--mat-sys-tertiary-container);
      color: var(--mat-sys-on-tertiary-container);
    }
    .node {
      font-family: monospace;
      opacity: 0.7;
    }
    input {
      min-width: 0;
      font: inherit;
      padding: 2px 4px;
    }
    .badge {
      font-size: 0.75em;
      font-weight: 600;
    }
    .wrong {
      grid-column: 1 / -1;
      font-size: 0.85em;
      color: var(--mat-sys-error);
    }
  `,
  host: { '[class.fresh]': 'fresh()' },
})
export class TrackRow {
  readonly item = input.required<Fruit>();

  private readonly lab = inject(TrackLabState);
  private readonly column = inject(ColumnState);
  readonly mode = this.column.mode;

  /** Numret på den här instansen i kolumnen. En ny siffra betyder en ny komponent och nya DOM-noder. */
  protected readonly node = untracked(() => this.column.created() + 1);
  private readonly bornAt = untracked(this.lab.generation);

  protected readonly fresh = computed(
    () => this.bornAt > 0 && this.lab.generation() === this.bornAt,
  );
  protected readonly note = signal('');
  protected readonly noteFor = signal<Fruit | null>(null);
  /** Anteckningen hör till en annan frukt än den raden nu visar. */
  readonly mismatch = computed(() => this.note() !== '' && this.noteFor()?.id !== this.item().id);

  constructor() {
    this.column.created.set(this.node);
    this.lab.rows.add(this);
    inject(DestroyRef).onDestroy(() => this.lab.rows.delete(this));
  }

  protected write(value: string): void {
    this.note.set(value);
    if (!value) this.noteFor.set(null);
    else if (this.noteFor()?.id !== this.item().id) this.noteFor.set(this.item());
  }
}

/** En kolumn med samma lista, men med ett eget sätt att spåra raderna. */
@Component({
  selector: 'app-track-column',
  imports: [TrackRow],
  providers: [ColumnState],
  template: `
    <h4>
      <code>track {{ expression() }}</code>
    </h4>
    <div class="rows">
      @switch (mode()) {
        @case ('id') {
          @for (item of lab.items(); track item.id) {
            <app-track-row [item]="item" />
          }
        }
        @case ('index') {
          @for (item of lab.items(); track $index) {
            <app-track-row [item]="item" />
          }
        }
        @case ('identity') {
          @for (item of lab.items(); track item) {
            <app-track-row [item]="item" />
          }
        }
      }
    </div>
    <p class="count">Skapade rader hittills: {{ state.created() }}</p>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    h4 {
      margin: 0 0 8px;
    }
    .rows {
      display: grid;
      gap: 6px;
    }
    .count {
      margin: 8px 0 0;
      font-size: 0.9em;
    }
  `,
})
export class TrackColumn {
  readonly mode = input.required<TrackMode>();

  protected readonly lab = inject(TrackLabState);
  protected readonly state = inject(ColumnState);
  protected readonly expression = computed(
    () => ({ id: 'item.id', index: '$index', identity: 'item' })[this.mode()],
  );

  constructor() {
    this.state.mode = this.mode;
  }
}

/**
 * Laboration: samma lista renderas med tre olika `track`-uttryck. Varje rad är en komponent med
 * ett eget fält för en anteckning. Övningens mål är att få en anteckning i `$index`-kolumnen att
 * hamna på fel frukt.
 */
@Component({
  selector: 'app-track-lab',
  imports: [MatButtonModule, MatIconModule, TrackColumn],
  providers: [TrackLabState],
  template: `
    <div class="actions">
      <button matButton="tonal" type="button" (click)="act('prepend')">Lägg till först</button>
      <button matButton="tonal" type="button" (click)="act('removeFirst')">Ta bort första</button>
      <button matButton="tonal" type="button" (click)="act('reverse')">Vänd ordningen</button>
      <button matButton="tonal" type="button" (click)="act('reload')">Hämta på nytt</button>
      <button matButton type="button" (click)="act('reset')">Börja om</button>
    </div>
    <p class="last" aria-live="polite">
      @if (lab.lastChange(); as change) {
        Senaste ändring: {{ change }}. Markerade rader skapades nyss.
      } @else {
        Skriv en anteckning på en rad i varje kolumn och prova knapparna.
      }
    </p>
    <div class="columns">
      <app-track-column mode="id" />
      <app-track-column mode="index" />
      <app-track-column mode="identity" />
    </div>
    @if (goalReached()) {
      <p class="goal" role="status">
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Där! Med <code>track $index</code> stannade komponenten kvar på sin plats, och dess
          anteckning följde inte med frukten.
        </span>
      </p>
    }
  `,
  styles: `
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .last {
      min-height: 1.5em;
    }
    .columns {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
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
export class TrackLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  protected readonly lab = inject(TrackLabState);
  private readonly progress = inject(ProgressService);
  private readonly injector = inject(Injector);
  protected readonly goalReached = signal(false);

  protected act(action: 'prepend' | 'removeFirst' | 'reverse' | 'reload' | 'reset'): void {
    this.lab[action]();
    if (action === 'reset') this.goalReached.set(false);
    // Raderna skapas, flyttas eller återanvänds först när listan renderas om.
    afterNextRender(() => this.check(), { injector: this.injector });
  }

  private check(): void {
    const missed = [...this.lab.rows].some((row) => row.mode() === 'index' && row.mismatch());
    if (!missed) return;
    this.goalReached.set(true);
    const id = this.exerciseId();
    if (id) this.progress.completeExercise(id);
  }
}
