import {
  Component,
  computed,
  createEnvironmentInjector,
  DestroyRef,
  EnvironmentInjector,
  inject,
  Injectable,
  InjectionToken,
  input,
  Provider,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';

let created = 0;

/** Varje instans får ett nummer, så att man ser om två nycklar ger samma objekt. */
@Injectable()
export class ConsoleLogger {
  readonly id = ++created;
}

/** En nyckel utan egen implementation, som i lektionens exempel. */
export abstract class AuditLogger {}

@Injectable()
export class ProductSearch {
  readonly name = 'ProductSearch';
}

@Injectable()
export class HelpArticleSearch {
  readonly name = 'HelpArticleSearch';
}

interface Source {
  readonly name: string;
}

export const SEARCH_SOURCES = new InjectionToken<Source | readonly Source[]>('search.sources');

export type AuditStrategy = 'useClass' | 'useExisting' | 'useFactory' | 'useValue';

const AUDIT_CODE: Record<AuditStrategy, string> = {
  useClass: '{ provide: AuditLogger, useClass: ConsoleLogger }',
  useExisting: '{ provide: AuditLogger, useExisting: ConsoleLogger }',
  useFactory: '{ provide: AuditLogger, useFactory: () => new ConsoleLogger() }',
  useValue: '{ provide: AuditLogger, useValue: new ConsoleLogger() }',
};

function auditProvider(strategy: AuditStrategy): Provider {
  switch (strategy) {
    case 'useClass':
      return { provide: AuditLogger, useClass: ConsoleLogger };
    case 'useExisting':
      return { provide: AuditLogger, useExisting: ConsoleLogger };
    case 'useFactory':
      return { provide: AuditLogger, useFactory: () => new ConsoleLogger() };
    case 'useValue':
      return { provide: AuditLogger, useValue: new ConsoleLogger() };
  }
}

export interface InjectResult {
  readonly expression: string;
  readonly value: string;
  readonly error?: boolean;
}

/**
 * Laboration: bygg en lista med providers och se vad `inject()` ger. Listan läggs i en riktig
 * injektor (`createEnvironmentInjector`) varje gång den ändras. Övningen är klar när
 * `AuditLogger` och `ConsoleLogger` ger samma instans och `SEARCH_SOURCES` ger båda källorna.
 */
@Component({
  selector: 'app-provider-lab',
  imports: [MatButtonModule, MatButtonToggleModule, MatCheckboxModule, MatIconModule],
  template: `
    <div class="controls">
      <div>
        <p id="audit-label" class="label">Provider för <code>AuditLogger</code></p>
        <mat-button-toggle-group
          aria-labelledby="audit-label"
          [value]="audit()"
          (change)="setAudit($event.value)"
        >
          <mat-button-toggle value="useClass">useClass</mat-button-toggle>
          <mat-button-toggle value="useExisting">useExisting</mat-button-toggle>
          <mat-button-toggle value="useFactory">useFactory</mat-button-toggle>
          <mat-button-toggle value="useValue">useValue</mat-button-toggle>
        </mat-button-toggle-group>
      </div>
      <div class="multi">
        <mat-checkbox [checked]="multi()[0]" (change)="setMulti(0, $event.checked)">
          <code>multi: true</code> på <code>ProductSearch</code>
        </mat-checkbox>
        <mat-checkbox [checked]="multi()[1]" (change)="setMulti(1, $event.checked)">
          <code>multi: true</code> på <code>HelpArticleSearch</code>
        </mat-checkbox>
      </div>
    </div>

    <pre><code>{{ code() }}</code></pre>

    <table>
      <caption>
        Vad injectorn ger
      </caption>
      <thead>
        <tr>
          <th scope="col">Anrop</th>
          <th scope="col">Resultat</th>
        </tr>
      </thead>
      <tbody>
        @for (row of results(); track row.expression) {
          <tr>
            <th scope="row">
              <code>{{ row.expression }}</code>
            </th>
            <td [class.error]="row.error">{{ row.value }}</td>
          </tr>
        }
      </tbody>
    </table>

    <div class="actions">
      <button matButton type="button" (click)="reset()">Börja om</button>
    </div>

    <p class="goal" role="status">
      @if (goalReached()) {
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Klart. <code>useExisting</code> är ett alias till samma instans, och med
          <code>multi: true</code> på båda samlas källorna i en array.
        </span>
      }
    </p>
  `,
  styles: `
    .controls {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      align-items: flex-start;
    }
    .label {
      margin: 0 0 4px;
    }
    .multi {
      display: flex;
      flex-direction: column;
    }
    pre {
      overflow-x: auto;
      padding: 8px 12px;
      border-radius: 8px;
      background: var(--mat-sys-surface-container);
    }
    table {
      border-collapse: collapse;
      width: 100%;
    }
    caption {
      text-align: left;
      font-weight: 500;
      padding-bottom: 4px;
    }
    th,
    td {
      text-align: left;
      padding: 4px 8px;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
    }
    th[scope='row'] {
      font-weight: normal;
    }
    td.error {
      color: var(--mat-sys-error);
    }
    .actions {
      margin-top: 12px;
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
export class ProviderLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);
  private readonly parent = inject(EnvironmentInjector);
  private injector?: EnvironmentInjector;

  protected readonly audit = signal<AuditStrategy>('useClass');
  protected readonly multi = signal<readonly [boolean, boolean]>([false, false]);
  protected readonly results = signal<readonly InjectResult[]>([]);
  protected readonly goalReached = signal(false);

  protected readonly code = computed(() => {
    const [a, b] = this.multi();
    const m = (on: boolean) => (on ? ', multi: true' : '');
    return [
      'providers: [',
      '  ConsoleLogger,',
      `  ${AUDIT_CODE[this.audit()]},`,
      `  { provide: SEARCH_SOURCES, useClass: ProductSearch${m(a)} },`,
      `  { provide: SEARCH_SOURCES, useClass: HelpArticleSearch${m(b)} },`,
      ']',
    ].join('\n');
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.injector?.destroy());
    this.run();
  }

  protected setAudit(strategy: AuditStrategy): void {
    this.audit.set(strategy);
    this.run();
  }

  protected setMulti(index: 0 | 1, on: boolean): void {
    this.multi.update(([a, b]) => (index === 0 ? [on, b] : [a, on]));
    this.run();
  }

  protected reset(): void {
    this.audit.set('useClass');
    this.multi.set([false, false]);
    this.run();
  }

  /** Bygger en ny injektor av listan och frågar den efter de tre nycklarna. */
  private run(): void {
    this.injector?.destroy();
    this.injector = undefined;
    created = 0;
    const [a, b] = this.multi();
    const mixed = a !== b;
    const providers: Provider[] = [ConsoleLogger, auditProvider(this.audit())];
    // Angular kastar felet för blandade multi bara i utvecklingsläge. Laborationen visar det
    // alltid och lägger då inte till källorna i injektorn.
    if (!mixed) {
      providers.push(
        { provide: SEARCH_SOURCES, useClass: ProductSearch, multi: a },
        { provide: SEARCH_SOURCES, useClass: HelpArticleSearch, multi: b },
      );
    }
    const injector = createEnvironmentInjector(providers, this.parent, 'ProviderLab');
    this.injector = injector;

    const logger = injector.get(ConsoleLogger);
    const audit = injector.get(AuditLogger) as ConsoleLogger;
    const same = audit === logger;

    let sources: InjectResult;
    if (mixed) {
      sources = {
        expression: 'inject(SEARCH_SOURCES)',
        value: 'Fel: Cannot mix multi providers and regular providers',
        error: true,
      };
    } else {
      const value = injector.get(SEARCH_SOURCES) as Source | readonly Source[];
      sources = {
        expression: 'inject(SEARCH_SOURCES)',
        value: Array.isArray(value)
          ? `[${value.map((s) => s.name).join(', ')}]`
          : (value as Source).name,
      };
    }

    this.results.set([
      { expression: 'inject(ConsoleLogger)', value: `ConsoleLogger #${logger.id}` },
      {
        expression: 'inject(AuditLogger)',
        value: `ConsoleLogger #${audit.id} (${same ? 'samma instans' : 'en annan instans'})`,
      },
      sources,
    ]);

    this.goalReached.set(same && a && b);
    const id = this.exerciseId();
    if (id && this.goalReached()) this.progress.completeExercise(id);
  }
}
