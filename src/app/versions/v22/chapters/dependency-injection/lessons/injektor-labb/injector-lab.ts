import { Component, inject, Injectable, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';

/** Var CounterStore läggs i `providers`. */
export type ProviderLevel = 'app' | 'panel' | 'kort';

let nextId = 1;

/** Tjänsten som korten injicerar. Varje instans får ett nummer så att man ser vilka som delar. */
@Injectable()
export class CounterStore {
  readonly id = nextId++;
  readonly count = signal(0);

  increment(): void {
    this.count.update((c) => c + 1);
  }
}

/** Laborationens eget tillstånd: vald nivå och om målet har nåtts. */
@Injectable()
export class InjectorLabState {
  readonly level = signal<ProviderLevel>('app');
  readonly goalReached = signal(false);
  onGoal?: () => void;

  incremented(): void {
    if (this.level() !== 'panel' || this.goalReached()) return;
    this.goalReached.set(true);
    this.onGoal?.();
  }
}

/** Kortet injicerar CounterStore och får den från närmaste injektor som har en. */
@Component({
  selector: 'app-counter-card',
  imports: [MatButtonModule],
  template: `
    <span class="instance">CounterStore #{{ store.id }}</span>
    <span class="count">{{ store.count() }}</span>
    <button
      matButton="tonal"
      type="button"
      [attr.aria-label]="'+1, ' + name()"
      (click)="increment()"
    >
      +1
    </button>
    @if (provides()) {
      <code class="providers">providers: [CounterStore]</code>
    }
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 1fr auto auto;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-radius: 12px;
      border: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface);
    }
    .instance {
      font-family: monospace;
    }
    .count {
      font-size: 1.4em;
      font-weight: 600;
      min-width: 1.5em;
      text-align: right;
    }
    .providers {
      grid-column: 1 / -1;
      font-size: 0.8em;
    }
  `,
})
export class CounterCard {
  /** Kortets namn för skärmläsare, t.ex. "panel A kort 1". */
  readonly name = input.required<string>();
  readonly provides = input(false);
  protected readonly store = inject(CounterStore);
  private readonly lab = inject(InjectorLabState);

  protected increment(): void {
    this.store.increment();
    this.lab.incremented();
  }
}

/** Ett kort med en egen provider: varje sådant kort får en egen instans. */
@Component({
  selector: 'app-own-counter-card',
  imports: [CounterCard],
  providers: [CounterStore],
  template: `<app-counter-card [name]="name()" [provides]="true" />`,
})
export class OwnCounterCard {
  readonly name = input.required<string>();
}

/** En panel utan egen provider: korten letar vidare uppåt. */
@Component({
  selector: 'app-plain-panel',
  template: `<ng-content />`,
  styles: `
    :host {
      display: contents;
    }
  `,
})
export class PlainPanel {}

/** En panel med egen provider: korten i panelen delar på panelens instans. */
@Component({
  selector: 'app-providing-panel',
  providers: [CounterStore],
  template: `
    <code class="providers">providers: [CounterStore]</code>
    <ng-content />
  `,
  styles: `
    :host {
      display: contents;
    }
    .providers {
      font-size: 0.8em;
    }
  `,
})
export class ProvidingPanel {}

/**
 * Laboration: två paneler med två kort var. Välj var `CounterStore` finns i `providers`, och se
 * vilka kort som delar instans. Övningen är klar när korten delar två och två.
 */
@Component({
  selector: 'app-injector-lab',
  imports: [
    MatButtonToggleModule,
    MatIconModule,
    CounterCard,
    OwnCounterCard,
    PlainPanel,
    ProvidingPanel,
  ],
  providers: [CounterStore, InjectorLabState],
  template: `
    <mat-button-toggle-group
      aria-label="Var CounterStore finns i providers"
      [value]="lab.level()"
      (change)="lab.level.set($event.value)"
    >
      <mat-button-toggle value="app">Laborationen</mat-button-toggle>
      <mat-button-toggle value="panel">Varje panel</mat-button-toggle>
      <mat-button-toggle value="kort">Varje kort</mat-button-toggle>
    </mat-button-toggle-group>

    <div class="tree">
      <code class="providers">InjectorLab · providers: [CounterStore]</code>
      <div class="panels">
        @for (panel of panels; track panel) {
          <section>
            <h4>Panel {{ panel }}</h4>
            @switch (lab.level()) {
              @case ('app') {
                <app-plain-panel>
                  <app-counter-card [name]="'panel ' + panel + ' kort 1'" />
                  <app-counter-card [name]="'panel ' + panel + ' kort 2'" />
                </app-plain-panel>
              }
              @case ('panel') {
                <app-providing-panel>
                  <app-counter-card [name]="'panel ' + panel + ' kort 1'" />
                  <app-counter-card [name]="'panel ' + panel + ' kort 2'" />
                </app-providing-panel>
              }
              @case ('kort') {
                <app-plain-panel>
                  <app-own-counter-card [name]="'panel ' + panel + ' kort 1'" />
                  <app-own-counter-card [name]="'panel ' + panel + ' kort 2'" />
                </app-plain-panel>
              }
            }
          </section>
        }
      </div>
    </div>

    <p class="goal" role="status">
      @if (lab.goalReached()) {
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Korten i samma panel delar instans, men panelerna har var sin. Panelens provider ligger
          närmare korten än laborationens, så den vinner.
        </span>
      }
    </p>
  `,
  styles: `
    .tree {
      margin-top: 12px;
      padding: 12px;
      border-radius: 16px;
      background: var(--mat-sys-surface-container);
    }
    .providers {
      font-size: 0.8em;
    }
    .panels {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 12px;
      margin-top: 8px;
    }
    section {
      display: grid;
      gap: 8px;
      align-content: start;
      padding: 12px;
      border-radius: 12px;
      background: var(--mat-sys-surface-container-high);
    }
    h4 {
      margin: 0;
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
export class InjectorLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  protected readonly lab = inject(InjectorLabState);
  private readonly progress = inject(ProgressService);
  protected readonly panels = ['A', 'B'] as const;

  constructor() {
    this.lab.onGoal = () => {
      const id = this.exerciseId();
      if (id) this.progress.completeExercise(id);
    };
  }
}
