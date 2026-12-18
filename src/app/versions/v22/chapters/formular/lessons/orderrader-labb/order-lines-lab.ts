import { Component, computed, inject, input, signal } from '@angular/core';
import {
  applyEach,
  form,
  FormField,
  min,
  minLength,
  required,
  schema,
} from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';

interface Rad {
  artikel: string;
  antal: number | null;
}

interface Order {
  rader: Rad[];
}

const NY_RAD: Rad = { artikel: '', antal: 1 };

export const ARTIKLAR = ['Kaffe', 'Te', 'Kanelbulle', 'Smörgås'] as const;

const radSchema = schema<Rad>((rad) => {
  required(rad.artikel, { message: 'Välj en artikel' });
  required(rad.antal, { message: 'Ange antal' });
  min(rad.antal, 1, { message: 'Minst 1' });
});

/**
 * Laboration: en order med rader som delar schema via applyEach(). Panelen visar listans egna
 * fel och errorSummary(). Övningen är klar när man har tagit bort en rad och ordern är giltig med
 * minst tre rader.
 */
@Component({
  selector: 'app-order-lines-lab',
  imports: [FormField, MatButtonModule, MatIconModule],
  template: `
    <div class="layout">
      <div class="rows" (input)="check()" (change)="check()">
        @for (rad of order.rader; track rad; let i = $index) {
          @let artikel = rad.artikel();
          @let antal = rad.antal();
          <fieldset>
            <legend>Rad {{ i + 1 }}</legend>
            <label>
              Artikel
              <select [formField]="rad.artikel">
                <option value="">Välj ...</option>
                @for (a of artiklar; track a) {
                  <option [value]="a">{{ a }}</option>
                }
              </select>
            </label>
            <label>
              Antal
              <input type="number" [formField]="rad.antal" />
            </label>
            <button
              matIconButton
              type="button"
              [attr.aria-label]="'Ta bort rad ' + (i + 1)"
              (click)="taBort(i)"
            >
              <mat-icon>delete</mat-icon>
            </button>
            @if (artikel.touched() && artikel.invalid()) {
              <p class="fel">{{ artikel.errors()[0].message }}</p>
            }
            @if (antal.touched() && antal.invalid()) {
              <p class="fel">{{ antal.errors()[0].message }}</p>
            }
          </fieldset>
        } @empty {
          <p class="empty">Inga rader.</p>
        }
        <button matButton="tonal" type="button" (click)="laggTill()">
          <mat-icon>add</mat-icon> Lägg till rad
        </button>
      </div>

      <dl class="panel">
        <dt><code>order.rader.length</code></dt>
        <dd class="count">{{ order.rader.length }}</dd>
        <dt><code>order.rader().errors()</code></dt>
        <dd class="own">{{ egnaFel() }}</dd>
        <dt><code>order.rader().errorSummary()</code></dt>
        <dd class="summary">{{ order.rader().errorSummary().length }} fel</dd>
        <dt><code>order().valid()</code></dt>
        <dd class="valid" [class.on]="order().valid()">{{ order().valid() }}</dd>
      </dl>
    </div>

    <ul class="checks" aria-live="polite">
      <li [class.done]="minstTre()">
        <mat-icon aria-hidden="true">{{
          minstTre() ? 'check_circle' : 'radio_button_unchecked'
        }}</mat-icon>
        <span>Minst tre rader</span>
      </li>
      <li [class.done]="harTagitBort()">
        <mat-icon aria-hidden="true">{{
          harTagitBort() ? 'check_circle' : 'radio_button_unchecked'
        }}</mat-icon>
        <span>En rad borttagen</span>
      </li>
      <li [class.done]="order().valid()">
        <mat-icon aria-hidden="true">{{
          order().valid() ? 'check_circle' : 'radio_button_unchecked'
        }}</mat-icon>
        <span>Hela ordern giltig</span>
      </li>
    </ul>

    @if (klar()) {
      <p class="goal" role="status">
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Klart. Raderna lades till och togs bort i modellen, och <code>applyEach()</code> gav varje
          ny rad samma regler.
        </span>
      </p>
    }
  `,
  styles: `
    .layout {
      display: grid;
      grid-template-columns: minmax(260px, 3fr) minmax(200px, 2fr);
      gap: 16px;
      align-items: start;
    }
    @media (max-width: 720px) {
      .layout {
        grid-template-columns: 1fr;
      }
    }
    .rows {
      display: grid;
      gap: 8px;
      justify-items: start;
    }
    fieldset {
      width: 100%;
      box-sizing: border-box;
      display: flex;
      flex-wrap: wrap;
      align-items: end;
      gap: 8px;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 12px;
      margin: 0;
      padding: 4px 8px 8px;
    }
    legend {
      font-weight: 500;
      padding: 0 4px;
    }
    label {
      display: grid;
      gap: 4px;
      font-size: 0.9em;
    }
    input,
    select {
      font: inherit;
      padding: 6px 8px;
      border-radius: 8px;
      border: 1px solid var(--mat-sys-outline);
      background: var(--mat-sys-surface);
      color: var(--mat-sys-on-surface);
    }
    input {
      width: 5em;
    }
    .fel {
      flex-basis: 100%;
      margin: 0;
      color: var(--mat-sys-error);
      font-size: 0.9em;
    }
    .panel {
      margin: 0;
      padding: 12px;
      border-radius: 16px;
      background: var(--mat-sys-surface-container);
      display: grid;
      gap: 2px;
      dt {
        font-size: 0.85em;
        color: var(--mat-sys-on-surface-variant);
      }
      dd {
        margin: 0 0 8px;
        font-weight: 500;
      }
      dd.on {
        color: var(--mat-sys-primary);
      }
    }
    .checks {
      list-style: none;
      padding: 0;
      margin: 12px 0 0;
      display: grid;
      gap: 4px;
      li {
        display: flex;
        align-items: center;
        gap: 6px;
        color: var(--mat-sys-on-surface-variant);
      }
      li.done {
        color: var(--mat-sys-on-surface);
        mat-icon {
          color: var(--mat-sys-primary);
        }
      }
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
export class OrderLinesLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly artiklar = ARTIKLAR;
  protected readonly modell = signal<Order>({ rader: [{ ...NY_RAD }] });
  protected readonly order = form(this.modell, (s) => {
    minLength(s.rader, 1, { message: 'Ordern behöver minst en rad' });
    applyEach(s.rader, radSchema);
  });

  protected readonly egnaFel = computed(
    () =>
      this.order
        .rader()
        .errors()
        .map((e) => e.message ?? e.kind)
        .join(', ') || '–',
  );

  protected readonly minstTre = computed(() => this.modell().rader.length >= 3);
  protected readonly harTagitBort = signal(false);
  protected readonly klar = computed(
    () => this.minstTre() && this.harTagitBort() && this.order().valid(),
  );

  protected laggTill(): void {
    this.modell.update((o) => ({ ...o, rader: [...o.rader, { ...NY_RAD }] }));
    this.check();
  }

  protected taBort(index: number): void {
    this.modell.update((o) => ({ ...o, rader: o.rader.filter((_, i) => i !== index) }));
    this.harTagitBort.set(true);
    this.check();
  }

  /** Körs efter varje ändring i formuläret och när rader läggs till eller tas bort. */
  protected check(): void {
    const id = this.exerciseId();
    if (id && this.klar()) this.progress.completeExercise(id);
  }
}
