import { Component, inject, input, signal } from '@angular/core';
import {
  email,
  FieldTree,
  form,
  FormField,
  FormRoot,
  hidden,
  minLength,
  pattern,
  required,
  validate,
} from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';

export interface Registrering {
  namn: string;
  epost: string;
  losenord: string;
  bekrafta: string;
  foretag: boolean;
  orgnr: string;
}

const TOM: Registrering = {
  namn: '',
  epost: '',
  losenord: '',
  bekrafta: '',
  foretag: false,
  orgnr: '',
};

/** Visar första felet för ett fält när användaren har lämnat det. */
@Component({
  selector: 'app-field-error',
  template: `
    @let state = field()();
    <div aria-live="polite">
      @if (state.touched() && state.invalid()) {
        <span class="error" [id]="errorId()">{{ state.errors()[0].message }}</span>
      }
    </div>
  `,
  styles: `
    .error {
      color: var(--mat-sys-error);
      font-size: 0.85em;
      font-weight: 400;
    }
  `,
})
export class FieldError {
  readonly field = input.required<FieldTree<string>>();
  readonly errorId = input.required<string>();
}

/**
 * Laboration: ett registreringsformulär med inbyggda regler, en regel som jämför två fält och ett
 * fält som bara finns för företagskunder. Övningen är klar när formuläret skickas in som
 * företagskund.
 */
@Component({
  selector: 'app-signup-lab',
  imports: [FormField, FormRoot, FieldError, MatButtonModule, MatIconModule],
  template: `
    <form [formRoot]="registrering" class="signup">
      <label>
        Namn
        <input
          [formField]="registrering.namn"
          [attr.aria-invalid]="visaFel(registrering.namn)"
          [attr.aria-describedby]="visaFel(registrering.namn) ? 'fel-namn' : null"
        />
      </label>
      <app-field-error [field]="registrering.namn" errorId="fel-namn" />
      <label>
        E-post
        <input
          type="email"
          [formField]="registrering.epost"
          [attr.aria-invalid]="visaFel(registrering.epost)"
          [attr.aria-describedby]="visaFel(registrering.epost) ? 'fel-epost' : null"
        />
      </label>
      <app-field-error [field]="registrering.epost" errorId="fel-epost" />
      <label>
        Lösenord
        <input
          type="password"
          [formField]="registrering.losenord"
          [attr.aria-invalid]="visaFel(registrering.losenord)"
          [attr.aria-describedby]="visaFel(registrering.losenord) ? 'fel-losen' : null"
        />
      </label>
      <app-field-error [field]="registrering.losenord" errorId="fel-losen" />
      <label>
        Upprepa lösenordet
        <input
          type="password"
          [formField]="registrering.bekrafta"
          [attr.aria-invalid]="visaFel(registrering.bekrafta)"
          [attr.aria-describedby]="visaFel(registrering.bekrafta) ? 'fel-bekrafta' : null"
        />
      </label>
      <app-field-error [field]="registrering.bekrafta" errorId="fel-bekrafta" />
      <label class="check">
        <input type="checkbox" [formField]="registrering.foretag" />
        Jag registrerar ett företag
      </label>
      @if (!registrering.orgnr().hidden()) {
        <label>
          Organisationsnummer
          <input
            [formField]="registrering.orgnr"
            placeholder="556677-8899"
            [attr.aria-invalid]="visaFel(registrering.orgnr)"
            [attr.aria-describedby]="visaFel(registrering.orgnr) ? 'fel-orgnr' : null"
          />
        </label>
        <app-field-error [field]="registrering.orgnr" errorId="fel-orgnr" />
      }
      <div class="actions">
        <button matButton="filled" type="submit" [disabled]="registrering().submitting()">
          {{ registrering().submitting() ? 'Skickar…' : 'Registrera' }}
        </button>
        <button matButton type="button" (click)="borja()">Börja om</button>
      </div>
    </form>

    <section class="state" aria-label="Formulärets tillstånd">
      <p>
        <code>registrering().valid()</code>:
        <strong [class.on]="registrering().valid()">{{ registrering().valid() }}</strong>
      </p>
      <p><code>errorSummary()</code>:</p>
      <ul>
        @for (fel of registrering().errorSummary(); track $index) {
          <li>
            <code>{{ fel.kind }}</code> {{ fel.message }}
          </li>
        } @empty {
          <li>Inga fel</li>
        }
      </ul>
      @if (skickat(); as data) {
        <p class="sent" role="status">
          Skickat: {{ data.namn }}{{ data.foretag ? ', företag ' + data.orgnr : '' }}
        </p>
      }
    </section>

    @if (goalReached()) {
      <p class="goal" role="status">
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Organisationsnumret valideras bara när det syns: dolda fält hoppar över alla sina regler.
          Lösenordsregeln läser det andra fältet med <code>valueOf</code> och körs om när något av
          dem ändras.
        </span>
      </p>
    }
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
      align-items: start;
    }
    .signup,
    .state {
      padding: 12px;
      border-radius: 16px;
      background: var(--mat-sys-surface-container);
    }
    .signup {
      display: grid;
      gap: 12px;
    }
    app-field-error {
      margin-top: -8px;
    }
    label {
      display: grid;
      gap: 4px;
      font-weight: 500;
    }
    label.check {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 400;
    }
    input:not([type='checkbox']) {
      font: inherit;
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid var(--mat-sys-outline);
      background: var(--mat-sys-surface);
      color: var(--mat-sys-on-surface);
    }
    .actions {
      display: flex;
      gap: 8px;
    }
    .state p {
      margin: 0 0 4px;
    }
    .state ul {
      margin: 0;
      padding-left: 20px;
      font-size: 0.9em;
    }
    .on {
      color: var(--mat-sys-primary);
    }
    .sent {
      margin-top: 12px;
      color: var(--mat-sys-primary);
    }
    .goal {
      grid-column: 1 / -1;
      display: flex;
      align-items: flex-start;
      gap: 6px;
      margin: 0;
      mat-icon {
        color: var(--mat-sys-primary);
      }
    }
  `,
})
export class SignupLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly modell = signal<Registrering>(TOM);
  protected readonly skickat = signal<Registrering | null>(null);
  protected readonly goalReached = signal(false);

  protected readonly registrering = form(
    this.modell,
    (s) => {
      required(s.namn, { message: 'Ange ditt namn' });
      required(s.epost, { message: 'Ange din e-post' });
      email(s.epost, { message: 'Ange en giltig e-post' });
      required(s.losenord, { message: 'Ange ett lösenord' });
      minLength(s.losenord, 8, { message: 'Lösenordet måste ha minst 8 tecken' });
      validate(s.bekrafta, ({ value, valueOf }) =>
        value() === valueOf(s.losenord)
          ? null
          : { kind: 'olikaLosenord', message: 'Lösenorden är inte lika' },
      );
      hidden(s.orgnr, { when: ({ valueOf }) => !valueOf(s.foretag) });
      required(s.orgnr, { message: 'Ange organisationsnumret' });
      pattern(s.orgnr, /^\d{6}-\d{4}$/, { message: 'Skriv som 556677-8899' });
    },
    {
      submission: {
        action: async (field) => {
          await new Promise((resolve) => setTimeout(resolve, 300));
          const data = field().value();
          this.skickat.set(data);
          if (data.foretag) this.markGoal();
        },
      },
    },
  );

  /** Samma villkor som FieldError använder för att visa felet. */
  protected visaFel(field: FieldTree<string>): boolean {
    const state = field();
    return state.touched() && state.invalid();
  }

  protected borja(): void {
    this.registrering().reset(TOM);
    this.skickat.set(null);
  }

  private markGoal(): void {
    this.goalReached.set(true);
    const id = this.exerciseId();
    if (id) this.progress.completeExercise(id);
  }
}
