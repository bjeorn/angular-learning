import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';
import { LabRoute, matchUrl } from './route-matching';

/** Routerna i den ordning laborationen börjar med. `produkter/ny` ligger för långt ner. */
export const START_ROUTES: readonly LabRoute[] = [
  { path: '', component: 'Start' },
  { path: 'produkter/:id', component: 'Produkt' },
  { path: 'produkter', component: 'Produktlista' },
  { path: 'produkter/ny', component: 'NyProdukt' },
  { path: '**', component: 'HittadesInte' },
];

/** URL:erna som prövas och komponenten som borde visas för var och en. */
export const TEST_URLS: readonly { readonly url: string; readonly expected: string }[] = [
  { url: '/', expected: 'Start' },
  { url: '/produkter', expected: 'Produktlista' },
  { url: '/produkter/42', expected: 'Produkt' },
  { url: '/produkter/ny', expected: 'NyProdukt' },
  { url: '/kampanj', expected: 'HittadesInte' },
];

/**
 * Laboration: flytta routes upp och ner och se vilken route som vinner för varje URL. Övningen
 * är klar när alla URL:er visar rätt komponent.
 */
@Component({
  selector: 'app-route-order-lab',
  imports: [MatButtonModule, MatIconModule],
  template: `
    <div class="layout">
      <section aria-labelledby="routes-title">
        <h4 id="routes-title">app.routes.ts</h4>
        <ol class="routes">
          @for (route of routes(); track route.path; let i = $index, first = $first, last = $last) {
            <li [class]="stepClass(route)">
              <span class="mark" aria-hidden="true">{{ stepMark(route) }}</span>
              <code
                >{{ '{' }} path: '{{ route.path }}', component: {{ route.component }}
                {{ '}' }}</code
              >
              <span class="buttons">
                <button
                  matIconButton
                  type="button"
                  [disabled]="first"
                  [attr.aria-label]="'Flytta upp ' + label(route)"
                  (click)="move(i, -1)"
                >
                  <mat-icon>arrow_upward</mat-icon>
                </button>
                <button
                  matIconButton
                  type="button"
                  [disabled]="last"
                  [attr.aria-label]="'Flytta ner ' + label(route)"
                  (click)="move(i, 1)"
                >
                  <mat-icon>arrow_downward</mat-icon>
                </button>
              </span>
            </li>
          }
        </ol>
      </section>

      <section aria-labelledby="urls-title">
        <h4 id="urls-title">URL:er</h4>
        <table>
          <thead>
            <tr>
              <th scope="col">URL</th>
              <th scope="col">Visas</th>
              <th scope="col">Borde visa</th>
            </tr>
          </thead>
          <tbody>
            @for (row of results(); track row.url) {
              <tr
                [class.selected]="row.url === selectedUrl()"
                [class.wrong]="!row.ok"
                (click)="selectedUrl.set(row.url)"
              >
                <td>
                  <button
                    type="button"
                    class="url"
                    [attr.aria-pressed]="row.url === selectedUrl()"
                    (click)="selectedUrl.set(row.url)"
                  >
                    {{ row.url }}
                  </button>
                </td>
                <td class="shown">
                  <mat-icon aria-hidden="true">{{ row.ok ? 'check' : 'close' }}</mat-icon>
                  <span>{{ row.shown }}{{ row.paramText }}</span>
                </td>
                <td>{{ row.expected }}</td>
              </tr>
            }
          </tbody>
        </table>
        <p class="trace" aria-live="polite">
          <code>{{ selectedUrl() }}</code> prövades mot {{ selected().steps.length }}
          {{ selected().steps.length === 1 ? 'route' : 'routes' }} innan routern stannade vid
          <code>'{{ selected().route?.path }}'</code>.
        </p>
      </section>
    </div>

    @if (goalReached()) {
      <p class="goal" role="status">
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Alla URL:er visar rätt sida. <code>produkter/ny</code> måste stå före
          <code>produkter/:id</code>, annars tolkas <code>ny</code> som ett id.
        </span>
      </p>
    }
  `,
  styles: `
    .layout {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 16px;
    }
    section {
      padding: 12px;
      border-radius: 16px;
      background: var(--mat-sys-surface-container);
    }
    h4 {
      margin: 0 0 8px;
      font-family: monospace;
    }
    .routes {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 4px;
    }
    .routes li {
      display: grid;
      grid-template-columns: 1.2em 1fr auto;
      align-items: center;
      gap: 6px;
      padding: 2px 4px 2px 8px;
      border-radius: 8px;
      border: 1px solid transparent;
    }
    .routes code {
      font-size: 0.85em;
      overflow-wrap: anywhere;
    }
    .routes .tried {
      color: var(--mat-sys-on-surface-variant);
    }
    .routes .hit {
      border-color: var(--mat-sys-primary);
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
    }
    .routes .skipped {
      opacity: 0.55;
    }
    .mark {
      font-weight: 700;
    }
    .buttons {
      display: flex;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9em;
    }
    th {
      text-align: left;
      font-weight: 500;
      color: var(--mat-sys-on-surface-variant);
      padding: 4px;
    }
    td {
      padding: 4px;
      border-top: 1px solid var(--mat-sys-outline-variant);
    }
    tr {
      cursor: pointer;
    }
    tr.selected {
      background: var(--mat-sys-surface-container-highest);
    }
    .url {
      font: inherit;
      font-family: monospace;
      background: none;
      border: none;
      padding: 0;
      color: inherit;
      cursor: pointer;
      text-decoration: underline dotted;
    }
    .shown {
      display: flex;
      align-items: center;
      gap: 4px;
      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
        color: var(--mat-sys-primary);
      }
    }
    tr.wrong .shown mat-icon {
      color: var(--mat-sys-error);
    }
    .trace {
      margin: 12px 0 0;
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
export class RouteOrderLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly routes = signal<readonly LabRoute[]>(START_ROUTES);
  protected readonly selectedUrl = signal('/produkter/ny');

  protected readonly results = computed(() =>
    TEST_URLS.map(({ url, expected }) => {
      const result = matchUrl(this.routes(), url);
      const shown = result.route?.component ?? '(ingen)';
      const params = Object.entries(result.params);
      const paramText = params.length
        ? ` (${params.map(([key, value]) => `${key} = '${value}'`).join(', ')})`
        : '';
      return { url, expected, shown, paramText, ok: shown === expected };
    }),
  );

  protected readonly selected = computed(() => matchUrl(this.routes(), this.selectedUrl()));
  protected readonly goalReached = computed(() => this.results().every((r) => r.ok));

  protected move(index: number, direction: -1 | 1): void {
    this.routes.update((routes) => {
      const next = [...routes];
      [next[index], next[index + direction]] = [next[index + direction], next[index]];
      return next;
    });
    const id = this.exerciseId();
    if (id && this.goalReached()) this.progress.completeExercise(id);
    this.restoreFocus(index + direction, direction);
  }

  /**
   * Raden flyttas i DOM:en och knappen kan bli inaktiverad, så fokus tappas. Flytta fokus till
   * samma knapp på routens nya plats, eller till den andra knappen om den är inaktiverad.
   */
  private restoreFocus(index: number, direction: -1 | 1): void {
    afterNextRender(
      () => {
        const row = this.host.nativeElement.querySelectorAll('.routes li')[index];
        const [up, down] = Array.from(row?.querySelectorAll('button') ?? []);
        const same = direction === -1 ? up : down;
        const other = direction === -1 ? down : up;
        (same && !same.disabled ? same : other)?.focus();
      },
      { injector: this.injector },
    );
  }

  protected label(route: LabRoute): string {
    return route.path === '' ? 'den tomma routen' : route.path;
  }

  protected stepClass(route: LabRoute): string {
    const { steps } = this.selected();
    const step = steps.find((s) => s.route === route);
    if (!step) return 'skipped';
    return step.matched ? 'hit' : 'tried';
  }

  protected stepMark(route: LabRoute): string {
    const step = this.selected().steps.find((s) => s.route === route);
    if (!step) return '';
    return step.matched ? '✓' : '✗';
  }
}
