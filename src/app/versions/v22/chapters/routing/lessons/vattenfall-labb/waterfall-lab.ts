import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';

/** Hur nivåerna hämtar sin data: `resolve` eller `resources`. */
export type LoadStrategy = 'resolve' | 'resources';

export interface RouteLevel {
  readonly name: string;
  readonly path: string;
  /** Namnet på det som hämtas, och typen på komponentens input. */
  readonly data: string;
  readonly ms: number;
}

/** Tre nästlade routes, med samma tider som exemplet i Angulars dokumentation. */
export const LEVELS: readonly RouteLevel[] = [
  { name: 'Förälder', path: 'projekt/:projektId', data: 'Projekt', ms: 200 },
  { name: 'Barn', path: 'uppgifter', data: 'Uppgifter', ms: 300 },
  { name: 'Barnbarn', path: ':uppgiftId', data: 'Uppgift', ms: 200 },
];

/** Målet: sidan ska visas efter högst så här många millisekunder. */
export const GOAL_MS = 200;

export interface LevelTiming {
  readonly level: RouteLevel;
  readonly start: number;
  readonly end: number;
  readonly blocking: boolean;
}

/**
 * Räknar ut när varje nivå hämtar sin data och när routen aktiveras. Resolvers körs en nivå i
 * taget, från förälder till barn. Route-resources startar samtidigt, och routen väntar bara på
 * de som inte är `nonBlocking`.
 */
export function timeline(
  strategy: LoadStrategy,
  nonBlocking: ReadonlySet<string>,
): { readonly levels: readonly LevelTiming[]; readonly activation: number } {
  if (strategy === 'resolve') {
    let start = 0;
    const levels = LEVELS.map((level) => {
      const timing = { level, start, end: start + level.ms, blocking: true };
      start = timing.end;
      return timing;
    });
    return { levels, activation: start };
  }
  const levels = LEVELS.map((level) => ({
    level,
    start: 0,
    end: level.ms,
    blocking: !nonBlocking.has(level.name),
  }));
  const activation = Math.max(0, ...levels.filter((l) => l.blocking).map((l) => l.end));
  return { levels, activation };
}

const SCALE_MS = LEVELS.reduce((sum, l) => sum + l.ms, 0);

/**
 * Laboration: välj mellan resolvers och route-resources och markera nivåer som `nonBlocking`.
 * Övningen är klar när sidan visas inom {@link GOAL_MS} ms med så få `nonBlocking` som möjligt.
 */
@Component({
  selector: 'app-waterfall-lab',
  imports: [MatButtonToggleModule, MatCheckboxModule, MatIconModule],
  template: `
    <mat-button-toggle-group
      aria-label="Hur routerna hämtar data"
      [value]="strategy()"
      (change)="setStrategy($event.value)"
    >
      <mat-button-toggle value="resolve">resolve</mat-button-toggle>
      <mat-button-toggle value="resources">resources</mat-button-toggle>
    </mat-button-toggle-group>

    <div class="chart" role="list" aria-label="Tidslinje för navigeringen">
      <div class="row axis-row" aria-hidden="true">
        <span></span>
        <div class="axis">
          @for (tick of ticks; track tick) {
            <span [style.left.%]="percent(tick)">{{ tick }}</span>
          }
        </div>
        <span class="unit">ms</span>
      </div>
      @for (row of result().levels; track row.level.name) {
        <div class="row" role="listitem">
          <div class="label">
            <strong>{{ row.level.name }}</strong>
            <code>{{ row.level.path }}</code>
            <mat-checkbox
              [aria-label]="'nonBlocking för ' + row.level.name"
              [disabled]="strategy() === 'resolve'"
              [checked]="isNonBlocking(row.level.name)"
              (change)="toggleNonBlocking(row.level.name, $event.checked)"
            >
              nonBlocking
            </mat-checkbox>
          </div>
          <div class="track">
            <div
              class="bar"
              [class.background]="!row.blocking"
              [style.left.%]="percent(row.start)"
              [style.width.%]="percent(row.end - row.start)"
            >
              {{ row.level.ms }} ms
            </div>
            <div
              class="activation"
              aria-hidden="true"
              [style.left.%]="percent(result().activation)"
            ></div>
          </div>
          <div class="input">
            input: <code>{{ inputType(row) }}</code>
          </div>
        </div>
      }
    </div>

    <p class="status" aria-live="polite">
      Routen aktiveras och sidan visas efter <strong>{{ result().activation }} ms</strong>.
      @if (strategy() === 'resolve') {
        Resolvers väntar på varandra, nivå för nivå.
      } @else if (anyNonBlocking()) {
        Nivåer med <code>nonBlocking</code> visar en laddningsindikator tills datan kommer.
      } @else {
        Alla nivåer hämtar samtidigt, och routen väntar på den långsammaste.
      }
    </p>

    @if (needless().length > 0 && result().activation <= goal) {
      <p class="hint">
        Sidan visas inom {{ goal }} ms, men det räcker med färre <code>nonBlocking</code>. Avmarkera
        {{ needless().join(' och ') }}: de nivåerna är klara inom {{ goal }} ms ändå, och
        blockerande data slipper laddningsindikatorer.
      </p>
    }

    @if (goalReached()) {
      <p class="goal" role="status">
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Sidan visas inom {{ goal }} ms. Route-resources hämtar parallellt, och med
          <code>nonBlocking</code> på bara den långsamma nivån väntar routen inte på den.
          Komponenten får då en <code>Resource</code> och visar själv att den laddar.
        </span>
      </p>
    }
  `,
  styles: `
    .chart {
      --label-width: 190px;
      --input-width: 170px;
      margin-top: 12px;
      padding: 8px 12px 12px;
      border-radius: 16px;
      background: var(--mat-sys-surface-container);
      overflow-x: auto;
    }
    .row.axis-row {
      min-height: 20px;
    }
    .unit {
      padding-left: 12px;
      font-size: 0.75em;
      color: var(--mat-sys-on-surface-variant);
    }
    .axis {
      position: relative;
      height: 16px;
      font-size: 0.75em;
      color: var(--mat-sys-on-surface-variant);
      span {
        position: absolute;
        transform: translateX(-50%);
        white-space: nowrap;
      }
    }
    .row {
      display: grid;
      grid-template-columns: var(--label-width) 1fr var(--input-width);
      align-items: center;
      min-width: 560px;
      min-height: 56px;
    }
    .label {
      display: grid;
      code {
        font-size: 0.8em;
      }
    }
    .track {
      position: relative;
      height: 28px;
      background: var(--mat-sys-surface-container-high);
      border-radius: 6px;
    }
    .bar {
      position: absolute;
      top: 0;
      bottom: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      font-size: 0.8em;
      white-space: nowrap;
      background: var(--mat-sys-primary);
      color: var(--mat-sys-on-primary);
      transition:
        left 300ms ease,
        width 300ms ease;
    }
    .bar.background {
      background: repeating-linear-gradient(
        45deg,
        var(--mat-sys-tertiary-container),
        var(--mat-sys-tertiary-container) 6px,
        var(--mat-sys-surface-container-high) 6px,
        var(--mat-sys-surface-container-high) 12px
      );
      color: var(--mat-sys-on-tertiary-container);
      outline: 1px solid var(--mat-sys-tertiary);
    }
    .input {
      padding-left: 12px;
      font-size: 0.85em;
    }
    .activation {
      position: absolute;
      top: -6px;
      bottom: -6px;
      margin-left: -1px;
      border-left: 2px dashed var(--mat-sys-error);
      transition: left 300ms ease;
    }
    .status {
      margin: 12px 0 0;
    }
    .hint {
      margin: 8px 0 0;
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
export class WaterfallLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly goal = GOAL_MS;
  protected readonly ticks = [0, 100, 200, 300, 400, 500, 600, 700];
  protected readonly strategy = signal<LoadStrategy>('resolve');
  private readonly nonBlocking = signal<ReadonlySet<string>>(new Set());

  protected readonly result = computed(() => timeline(this.strategy(), this.nonBlocking()));
  protected readonly anyNonBlocking = computed(() => this.result().levels.some((l) => !l.blocking));
  /** Nivåer markerade som `nonBlocking` fast de är klara inom målet ändå. */
  protected readonly needless = computed(() =>
    this.result()
      .levels.filter((l) => !l.blocking && l.level.ms <= GOAL_MS)
      .map((l) => l.level.name),
  );
  /** Målet kräver minsta möjliga uppsättning `nonBlocking`, inte bara att tiden räcker. */
  protected readonly goalReached = computed(
    () => this.result().activation <= GOAL_MS && this.needless().length === 0,
  );

  protected percent(ms: number): number {
    return (ms / SCALE_MS) * 100;
  }

  protected inputType(row: LevelTiming): string {
    return row.blocking ? row.level.data : `Resource<${row.level.data}>`;
  }

  protected isNonBlocking(name: string): boolean {
    return this.strategy() === 'resources' && this.nonBlocking().has(name);
  }

  protected setStrategy(strategy: LoadStrategy): void {
    this.strategy.set(strategy);
    this.checkGoal();
  }

  protected toggleNonBlocking(name: string, checked: boolean): void {
    this.nonBlocking.update((set) => {
      const next = new Set(set);
      if (checked) next.add(name);
      else next.delete(name);
      return next;
    });
    this.checkGoal();
  }

  private checkGoal(): void {
    const id = this.exerciseId();
    if (id && this.goalReached()) this.progress.completeExercise(id);
  }
}
