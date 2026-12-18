import {
  Component,
  computed,
  inject,
  Injectable,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { disabled, form, FormField, FormValueControl, min } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';

/** Vilka delar av FormValueControl som kontrollen använder. `value` är alltid med. */
export type Koppling = 'touch' | 'invalid' | 'disabled';

/**
 * Labbens reglage. En avbockad koppling gör att kontrollen låtsas sakna den: den skickar inte
 * `touch`, eller bryr sig inte om inputen den får.
 */
@Injectable()
export class Kopplingar {
  readonly touch = signal(false);
  readonly invalid = signal(false);
  readonly disabled = signal(false);

  nollstall(): void {
    this.touch.set(false);
    this.invalid.set(false);
    this.disabled.set(false);
  }
}

/** En egen kontroll: betyg med fem stjärnor, som i lektionens exempel. */
@Component({
  selector: 'app-lab-betyg',
  template: `
    <div
      role="group"
      aria-label="Betyg"
      class="stars"
      [class.ogiltig]="visaOgiltig()"
      (focusout)="lamnar($event)"
    >
      @for (n of steg; track n) {
        <button
          type="button"
          [attr.aria-pressed]="n === value()"
          [attr.aria-label]="n + ' av 5'"
          [attr.aria-invalid]="visaOgiltig() || null"
          [disabled]="sparrad()"
          (click)="value.set(n)"
        >
          {{ value() >= n ? '★' : '☆' }}
        </button>
      }
    </div>
  `,
  styles: `
    .stars {
      display: inline-flex;
      gap: 2px;
      padding: 4px;
      border-radius: 8px;
      border: 2px solid transparent;
    }
    .stars.ogiltig {
      border-color: var(--mat-sys-error);
    }
    button {
      font: inherit;
      font-size: 1.5em;
      line-height: 1;
      padding: 4px 6px;
      border: none;
      border-radius: 6px;
      background: transparent;
      color: var(--mat-sys-primary);
      cursor: pointer;
    }
    button:disabled {
      color: var(--mat-sys-on-surface-variant);
      opacity: 0.5;
      cursor: default;
    }
  `,
})
export class LabBetyg implements FormValueControl<number> {
  readonly value = model(0);
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly touch = output<void>();

  private readonly kopplingar = inject(Kopplingar);
  protected readonly steg = [1, 2, 3, 4, 5];
  protected readonly sparrad = computed(() => this.kopplingar.disabled() && this.disabled());
  protected readonly visaOgiltig = computed(() => this.kopplingar.invalid() && this.invalid());

  /** Skickar `touch` först när fokus lämnar hela gruppen, inte när det flyttas mellan stjärnorna. */
  protected lamnar(event: FocusEvent): void {
    const till = event.relatedTarget as Node | null;
    if (till && (event.currentTarget as HTMLElement).contains(till)) return;
    if (this.kopplingar.touch()) this.touch.emit();
  }
}

interface Recension {
  betyg: number;
  last: boolean;
}

const START: Recension = { betyg: 0, last: false };

/**
 * Laboration: en egen kontroll som implementerar FormValueControl. Läsaren slår på kontrollens
 * kopplingar en i taget och ser vad fältets tillstånd gör. Övningen är klar när läsaren har sett
 * vad som händer utan `touch` och fått alla tre kopplingarna att verka.
 */
@Component({
  selector: 'app-custom-control-lab',
  imports: [FormField, LabBetyg, MatButtonModule, MatIconModule],
  providers: [Kopplingar],
  template: `
    <div class="layout">
      <section class="demo" aria-label="Formulär med egen kontroll">
        <fieldset class="kopplingar">
          <legend>Kontrollen använder</legend>
          <label class="check">
            <input type="checkbox" checked disabled />
            <span><code>value = model(0)</code> (krävs)</span>
          </label>
          <label class="check">
            <input
              type="checkbox"
              [checked]="kopplingar.touch()"
              (change)="koppla('touch', $any($event.target).checked)"
            />
            <span><code>touch = output()</code></span>
          </label>
          <label class="check">
            <input
              type="checkbox"
              [checked]="kopplingar.invalid()"
              (change)="koppla('invalid', $any($event.target).checked)"
            />
            <span><code>invalid = input(false)</code></span>
          </label>
          <label class="check">
            <input
              type="checkbox"
              [checked]="kopplingar.disabled()"
              (change)="koppla('disabled', $any($event.target).checked)"
            />
            <span><code>disabled = input(false)</code></span>
          </label>
        </fieldset>

        <div class="falt">
          <span class="etikett">Ditt betyg</span>
          <app-lab-betyg
            [formField]="recension.betyg"
            (focusout)="lamnade($event)"
            (click)="klickade()"
          />
          <p class="fel" aria-live="polite">
            @if (betyg().touched() && betyg().invalid()) {
              {{ betyg().errors()[0].message }}
            }
          </p>
        </div>

        <label class="check">
          <input type="checkbox" [formField]="recension.last" (change)="kontrollera()" />
          Lås betyget (<code>disabled()</code> i schemat)
        </label>

        <div class="actions">
          <button matButton="tonal" type="button" (click)="nollstallFaltet()">
            Nollställ fältet
          </button>
          <button matButton type="button" (click)="borjaOm()">Börja om</button>
        </div>
      </section>

      <section class="state" aria-label="Fältets tillstånd">
        <table>
          <tbody>
            <tr>
              <th scope="row"><code>value()</code></th>
              <td>{{ betyg().value() }}</td>
            </tr>
            <tr>
              <th scope="row"><code>dirty()</code></th>
              <td [class.on]="betyg().dirty()">{{ betyg().dirty() }}</td>
            </tr>
            <tr>
              <th scope="row"><code>touched()</code></th>
              <td [class.on]="betyg().touched()">{{ betyg().touched() }}</td>
            </tr>
            <tr>
              <th scope="row"><code>invalid()</code></th>
              <td [class.on]="betyg().invalid()">{{ betyg().invalid() }}</td>
            </tr>
            <tr>
              <th scope="row"><code>disabled()</code></th>
              <td [class.on]="betyg().disabled()">{{ betyg().disabled() }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>

    <p class="handelse" role="status">{{ handelse() }}</p>

    <ul class="checks">
      @for (steg of stegLista(); track steg.id) {
        <li [class.done]="steg.klar">
          <mat-icon aria-hidden="true">{{
            steg.klar ? 'check_circle' : 'radio_button_unchecked'
          }}</mat-icon>
          <span
            >{{ steg.text }}<span class="sr-only">{{ steg.klar ? ': klart' : '' }}</span></span
          >
        </li>
      }
    </ul>

    <div class="goal-region" role="status">
      @if (goalReached()) {
        <p class="goal">
          <mat-icon aria-hidden="true">check_circle</mat-icon>
          <span>
            Bara <code>value</code> krävs, men utan <code>touch</code> blir fältet aldrig
            <code>touched</code> och felet syns först vid inskickning. <code>invalid</code> och
            <code>disabled</code> fyller <code>[formField]</code> i, men kontrollen måste själv
            använda dem.
          </span>
        </p>
      }
    </div>
  `,
  styles: `
    .layout {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 16px;
      align-items: start;
    }
    .demo,
    .state {
      display: grid;
      gap: 12px;
      padding: 12px;
      border-radius: 16px;
      background: var(--mat-sys-surface-container);
    }
    .kopplingar {
      display: grid;
      gap: 6px;
      margin: 0;
      padding: 8px 12px 12px;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 12px;
    }
    legend {
      font-weight: 500;
      padding: 0 4px;
    }
    label.check {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .falt {
      display: grid;
      gap: 4px;
    }
    .etikett {
      font-weight: 500;
    }
    .fel {
      min-height: 1.4em;
      margin: 0;
      color: var(--mat-sys-error);
      font-size: 0.9em;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th,
    td {
      text-align: left;
      padding: 4px 8px;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
    }
    td {
      color: var(--mat-sys-on-surface-variant);
    }
    td.on {
      color: var(--mat-sys-primary);
      font-weight: 600;
    }
    .handelse {
      min-height: 1.5em;
    }
    .checks {
      list-style: none;
      padding: 0;
      margin: 0;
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
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
  `,
})
export class CustomControlLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);
  protected readonly kopplingar = inject(Kopplingar);

  protected readonly modell = signal<Recension>({ ...START });
  protected readonly recension = form(this.modell, (s) => {
    min(s.betyg, 1, { message: 'Välj ett betyg' });
    disabled(s.betyg, { when: ({ valueOf }) => valueOf(s.last) });
  });
  protected readonly betyg = computed(() => this.recension.betyg());

  protected readonly handelse = signal('');
  protected readonly sagUtanTouch = signal(false);
  protected readonly sagTouch = signal(false);
  protected readonly sagInvalid = signal(false);
  protected readonly sagDisabled = signal(false);

  protected readonly stegLista = computed(() => [
    {
      id: 'utan-touch',
      klar: this.sagUtanTouch(),
      text: 'Lämna kontrollen utan touch och se att fältet inte blir touched',
    },
    {
      id: 'touch',
      klar: this.sagTouch(),
      text: 'Få fältet touched när fokus lämnar kontrollen',
    },
    {
      id: 'invalid',
      klar: this.sagInvalid(),
      text: 'Få kontrollen att själv visa att värdet är ogiltigt',
    },
    {
      id: 'disabled',
      klar: this.sagDisabled(),
      text: 'Få kontrollen att spärras när fältet är låst',
    },
  ]);

  protected readonly goalReached = computed(() => this.stegLista().every((s) => s.klar));

  protected koppla(koppling: Koppling, pa: boolean): void {
    this.kopplingar[koppling].set(pa);
    this.kontrollera();
  }

  /** Körs när fokus lämnar kontrollen, efter att kontrollen själv har hanterat händelsen. */
  protected lamnade(event: FocusEvent): void {
    const till = event.relatedTarget as Node | null;
    if (till && (event.currentTarget as HTMLElement).contains(till)) return;
    const state = this.betyg();
    if (!this.kopplingar.touch()) {
      if (!state.touched()) {
        this.sagUtanTouch.set(true);
        this.handelse.set(
          'Fokus lämnade kontrollen, men den skickade ingen touch. touched() är fortfarande false.',
        );
      }
    } else if (state.touched()) {
      this.sagTouch.set(true);
      this.handelse.set('Kontrollen skickade touch när fokus lämnade den. Fältet är touched.');
    }
    this.kontrollera();
  }

  /** Ett klick på en stjärna. Utan disabled-kopplingen går kontrollen att använda fast fältet är låst. */
  protected klickade(): void {
    if (this.betyg().disabled() && !this.kopplingar.disabled()) {
      this.handelse.set(
        'Fältet är låst, men kontrollen läser inte disabled. Stjärnorna går fortfarande att använda.',
      );
    }
    this.kontrollera();
  }

  /** Bockar av de steg som gäller just nu. */
  protected kontrollera(): void {
    const state = this.betyg();
    if (this.kopplingar.invalid() && state.invalid() && !this.sagInvalid()) {
      this.sagInvalid.set(true);
      this.handelse.set('Kontrollen läser invalid och får en röd ram när värdet är ogiltigt.');
    }
    if (this.kopplingar.disabled() && state.disabled() && !this.sagDisabled()) {
      this.sagDisabled.set(true);
      this.handelse.set('Kontrollen läser disabled och spärrar stjärnorna medan fältet är låst.');
    }
    const id = this.exerciseId();
    if (id && this.goalReached()) this.progress.completeExercise(id);
  }

  protected nollstallFaltet(): void {
    this.recension().reset({ ...START });
    this.handelse.set('Fältet är nollställt: inte touched, inte dirty.');
  }

  protected borjaOm(): void {
    this.recension().reset({ ...START });
    this.kopplingar.nollstall();
    this.sagUtanTouch.set(false);
    this.sagTouch.set(false);
    this.sagInvalid.set(false);
    this.sagDisabled.set(false);
    this.handelse.set('');
  }
}
