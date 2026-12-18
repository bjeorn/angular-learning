import { Component, computed, inject, input, signal } from '@angular/core';
import { email, Field, form, FormField, required, submit } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { ErrorStateMatcher, ShowOnDirtyErrorStateMatcher } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ProgressService } from '../../../../../../core/progress/progress';

/** Visar felet så fort fältet har ändrats eller lämnats. Samma som i lektionens exempel. */
export class DirektFel implements ErrorStateMatcher {
  isErrorState(): boolean {
    return false;
  }

  isSignalErrorState(field: Field<unknown> | null): boolean {
    if (!field) return false;
    const state = field();
    return state.invalid() && (state.dirty() || state.touched());
  }
}

export type MatcherId = 'standard' | 'dirty' | 'egen';

export const MATCHERS: Readonly<Record<MatcherId, ErrorStateMatcher>> = {
  standard: new ErrorStateMatcher(),
  dirty: new ShowOnDirtyErrorStateMatcher(),
  egen: new DirektFel(),
};

const TOM = { namn: '', epost: '' };

/**
 * Laboration: ett Material-formulär där användaren växlar ErrorStateMatcher och ser när felen
 * visas. Övningen är klar när man har sett ett fel efter blur med standardmatchern, ett fel
 * medan man skriver med dirty-matchern och alla fel efter Skicka med den egna matchern.
 */
@Component({
  selector: 'app-error-state-lab',
  imports: [
    FormField,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  template: `
    <mat-button-toggle-group
      aria-label="ErrorStateMatcher"
      [value]="matcherId()"
      (change)="byt($event.value)"
    >
      <mat-button-toggle value="standard">Standard</mat-button-toggle>
      <mat-button-toggle value="dirty">ShowOnDirty</mat-button-toggle>
      <mat-button-toggle value="egen">Egen (dirty eller touched)</mat-button-toggle>
    </mat-button-toggle-group>
    <p class="rule">
      Fel visas när: <code>{{ regel() }}</code>
    </p>

    <div class="fields" (input)="check()" (focusout)="check()">
      <mat-form-field>
        <mat-label>Namn</mat-label>
        <input matInput [formField]="kontakt.namn" [errorStateMatcher]="matcher()" />
        <mat-hint>Ditt för- och efternamn</mat-hint>
        <mat-error>{{ kontakt.namn().errors()[0]?.message }}</mat-error>
      </mat-form-field>
      <mat-form-field>
        <mat-label>E-post</mat-label>
        <input matInput type="email" [formField]="kontakt.epost" [errorStateMatcher]="matcher()" />
        <mat-error>{{ kontakt.epost().errors()[0]?.message }}</mat-error>
      </mat-form-field>
    </div>

    <div class="buttons">
      <button matButton="filled" type="button" (click)="skicka()">Skicka</button>
      <button matButton type="button" (click)="aterstall()">Återställ</button>
    </div>

    <p class="status" aria-live="polite">{{ status() }}</p>

    <ul class="checks">
      @for (mal of mal(); track mal.text) {
        <li [class.done]="mal.klar">
          <mat-icon aria-hidden="true">{{
            mal.klar ? 'check_circle' : 'radio_button_unchecked'
          }}</mat-icon>
          <span>{{ mal.text }}</span>
        </li>
      }
    </ul>

    @if (klar()) {
      <p class="goal" role="status">
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Klart. Material frågar matcherns <code>isSignalErrorState()</code>. Standard väntar på
          touched, ShowOnDirty på dirty, och bara en matcher som tittar på båda visar fel både
          tidigt och vid inskickning.
        </span>
      </p>
    }
  `,
  styles: `
    .rule {
      margin: 8px 0;
      color: var(--mat-sys-on-surface-variant);
    }
    .fields {
      display: flex;
      flex-wrap: wrap;
      gap: 0 16px;
      mat-form-field {
        flex: 1 1 220px;
      }
    }
    .buttons {
      display: flex;
      gap: 8px;
      margin-top: 12px;
    }
    .status {
      min-height: 1.5em;
      color: var(--mat-sys-on-surface-variant);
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
export class ErrorStateLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly modell = signal({ ...TOM });
  protected readonly kontakt = form(this.modell, (s) => {
    required(s.namn, { message: 'Ange ditt namn' });
    required(s.epost, { message: 'Ange din e-post' });
    email(s.epost, { message: 'Ange en giltig e-post' });
  });

  protected readonly matcherId = signal<MatcherId>('standard');
  protected readonly matcher = computed(() => MATCHERS[this.matcherId()]);
  protected readonly regel = computed(
    () =>
      ({
        standard: 'invalid() && touched()',
        dirty: 'invalid() && dirty()',
        egen: 'invalid() && (dirty() || touched())',
      })[this.matcherId()],
  );

  /** Antal fält som just nu visar fel, enligt vald matcher. */
  protected readonly synligaFel = computed(
    () =>
      [this.kontakt.namn, this.kontakt.epost].filter((f) =>
        this.matcher().isSignalErrorState?.(f as Field<unknown>),
      ).length,
  );

  protected readonly status = signal('');

  private readonly blurFel = signal(false);
  private readonly skrivFel = signal(false);
  private readonly skickaFel = signal(false);

  protected readonly mal = computed(() => [
    { text: 'Standard: ett fel syns efter att du lämnat fältet', klar: this.blurFel() },
    { text: 'ShowOnDirty: ett fel syns medan du skriver', klar: this.skrivFel() },
    { text: 'Egen: alla fel syns efter Skicka', klar: this.skickaFel() },
  ]);
  protected readonly klar = computed(() => this.mal().every((m) => m.klar));

  protected byt(id: MatcherId): void {
    this.matcherId.set(id);
    this.aterstall();
  }

  protected check(): void {
    const id = this.matcherId();
    const fields = [this.kontakt.namn(), this.kontakt.epost()];
    if (id === 'standard' && fields.some((f) => f.touched() && f.invalid())) {
      this.blurFel.set(true);
    }
    if (id === 'dirty' && fields.some((f) => f.dirty() && !f.touched() && f.invalid())) {
      this.skrivFel.set(true);
    }
    this.markeraKlar();
  }

  protected async skicka(): Promise<void> {
    const ok = await submit(this.kontakt, async () => undefined);
    if (ok) {
      this.status.set('Skickat.');
      return;
    }
    const antal = this.synligaFel();
    const ogiltiga = [this.kontakt.namn(), this.kontakt.epost()].filter((f) => f.invalid()).length;
    this.status.set(`Inte skickat. ${antal} av ${ogiltiga} ogiltiga fält visar fel.`);
    if (this.matcherId() === 'egen' && antal === ogiltiga && antal > 0) {
      this.skickaFel.set(true);
    }
    this.check();
  }

  protected aterstall(): void {
    this.kontakt().reset({ ...TOM });
    this.status.set('');
  }

  private markeraKlar(): void {
    const id = this.exerciseId();
    if (id && this.klar()) this.progress.completeExercise(id);
  }
}
