import { Component, computed, inject, input, signal } from '@angular/core';
import { email, FieldTree, form, FormField, minLength, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';

interface Inloggning {
  epost: string;
  losenord: string;
}

const TOM: Inloggning = { epost: '', losenord: '' };

/**
 * Laboration: ett inloggningsformulär med Signal Forms och en tabell som visar varje fälts
 * tillstånd. Övningen är klar när man har sett ett fält som är dirty men inte touched, och ett
 * som är touched men inte dirty.
 */
@Component({
  selector: 'app-field-state-lab',
  imports: [FormField, MatButtonModule, MatIconModule],
  template: `
    <div class="layout">
      <div class="fields" (input)="check()" (focusout)="check()">
        <label>
          E-post
          <input type="email" autocomplete="off" [formField]="inloggning.epost" />
        </label>
        <label>
          Lösenord
          <input type="password" autocomplete="off" [formField]="inloggning.losenord" />
        </label>
        <div class="buttons">
          <button matButton="tonal" type="button" (click)="fyllIFranKod()">
            Sätt e-post från kod
          </button>
          <button matButton type="button" (click)="aterstall()">Återställ</button>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th scope="col">Fält</th>
            <th scope="col">value()</th>
            <th scope="col">touched()</th>
            <th scope="col">dirty()</th>
            <th scope="col">valid()</th>
            <th scope="col">errors()</th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.name) {
            <tr>
              <th scope="row">
                <code>{{ row.name }}</code>
              </th>
              <td>
                <code>{{ row.value }}</code>
              </td>
              <td [class.on]="row.touched">{{ row.touched }}</td>
              <td [class.on]="row.dirty">{{ row.dirty }}</td>
              <td [class.on]="row.valid">{{ row.valid }}</td>
              <td>{{ row.errors }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    <ul class="checks" aria-live="polite">
      <li [class.done]="sawDirtyOnly()">
        <mat-icon aria-hidden="true">{{
          sawDirtyOnly() ? 'check_circle' : 'radio_button_unchecked'
        }}</mat-icon>
        <span>Ett fält som är <code>dirty</code> men inte <code>touched</code></span>
      </li>
      <li [class.done]="sawTouchedOnly()">
        <mat-icon aria-hidden="true">{{
          sawTouchedOnly() ? 'check_circle' : 'radio_button_unchecked'
        }}</mat-icon>
        <span>Ett fält som är <code>touched</code> men inte <code>dirty</code></span>
      </li>
    </ul>

    @if (goalReached()) {
      <p class="goal" role="status">
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          <code>dirty</code> blir sant så fort användaren ändrar värdet, <code>touched</code> först
          när fältet lämnas. Värden som sätts från kod ändrar inget av dem.
        </span>
      </p>
    }
  `,
  styles: `
    .layout {
      display: grid;
      grid-template-columns: minmax(220px, 1fr) minmax(320px, 2fr);
      gap: 16px;
      align-items: start;
    }
    @media (max-width: 720px) {
      .layout {
        grid-template-columns: 1fr;
      }
    }
    .fields {
      display: grid;
      gap: 12px;
      padding: 12px;
      border-radius: 16px;
      background: var(--mat-sys-surface-container);
    }
    label {
      display: grid;
      gap: 4px;
      font-weight: 500;
    }
    input {
      font: inherit;
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid var(--mat-sys-outline);
      background: var(--mat-sys-surface);
      color: var(--mat-sys-on-surface);
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9em;
      overflow-wrap: anywhere;
    }
    th,
    td {
      text-align: left;
      padding: 6px 4px;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
    }
    thead th {
      font-weight: 500;
      font-family: monospace;
      color: var(--mat-sys-on-surface-variant);
    }
    td {
      color: var(--mat-sys-on-surface-variant);
    }
    td.on {
      color: var(--mat-sys-primary);
      font-weight: 600;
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
export class FieldStateLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly modell = signal<Inloggning>(TOM);
  protected readonly inloggning = form(this.modell, (s) => {
    required(s.epost, { message: 'Ange din e-post' });
    email(s.epost, { message: 'Ange en giltig e-post' });
    required(s.losenord, { message: 'Ange ett lösenord' });
    minLength(s.losenord, 8, { message: 'Minst 8 tecken' });
  });

  protected readonly rows = computed(() =>
    (['epost', 'losenord'] as const).map((name) => {
      const field: FieldTree<string> = this.inloggning[name];
      const state = field();
      const value = name === 'losenord' ? '•'.repeat(state.value().length) : state.value();
      return {
        name,
        value: `'${value}'`,
        touched: state.touched(),
        dirty: state.dirty(),
        valid: state.valid(),
        errors:
          state
            .errors()
            .map((e) => e.kind)
            .join(', ') || '–',
      };
    }),
  );

  protected readonly sawDirtyOnly = signal(false);
  protected readonly sawTouchedOnly = signal(false);
  protected readonly goalReached = computed(() => this.sawDirtyOnly() && this.sawTouchedOnly());

  /** Körs efter inmatning och när ett fält tappar fokus. */
  protected check(): void {
    for (const row of this.rows()) {
      if (row.dirty && !row.touched) this.sawDirtyOnly.set(true);
      if (row.touched && !row.dirty) this.sawTouchedOnly.set(true);
    }
    const id = this.exerciseId();
    if (id && this.goalReached()) this.progress.completeExercise(id);
  }

  protected fyllIFranKod(): void {
    this.inloggning.epost().value.set('ada@example.com');
  }

  protected aterstall(): void {
    this.inloggning().reset(TOM);
  }
}
