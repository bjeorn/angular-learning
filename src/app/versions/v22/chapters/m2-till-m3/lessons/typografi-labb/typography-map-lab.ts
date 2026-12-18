import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ProgressService } from '../../../../../../core/progress/progress';

/** M3:s type scale: fem roller i tre storlekar. */
export const M3_NIVAER: readonly string[] = [
  'display',
  'headline',
  'title',
  'body',
  'label',
].flatMap((roll) => ['large', 'medium', 'small'].map((storlek) => `${roll}-${storlek}`));

export interface Rad {
  readonly m2: string;
  readonly exempel: string;
  /** Nivån som Materials `typography-hierarchy($back-compat: true)` mappar M2-nivån till. */
  readonly m3: string;
}

export const RADER: readonly Rad[] = [
  { m2: 'headline-1', exempel: 'Välkommen', m3: 'display-large' },
  { m2: 'headline-5', exempel: 'Beställningar', m3: 'headline-medium' },
  { m2: 'subtitle-1', exempel: 'Senaste veckan', m3: 'title-large' },
  { m2: 'subtitle-2', exempel: 'Leveransadress', m3: 'title-medium' },
  { m2: 'body-2', exempel: 'Din order skickas i morgon.', m3: 'body-large' },
  { m2: 'caption', exempel: 'Uppdaterad 10:42', m3: 'label-small' },
];

/** Antal rader som är rätt. */
export function antalRatt(val: readonly (string | null)[]): number {
  return RADER.filter((rad, i) => val[i] === rad.m3).length;
}

/**
 * Laboration: välj M3-nivå för varje M2-typografinivå i en stilguide. Förhandsvisningen
 * använder temats systemvariabler. Klar när alla rader följer Materials egen mappning.
 */
@Component({
  selector: 'app-typography-map-lab',
  imports: [MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule],
  template: `
    <table>
      <thead>
        <tr>
          <th scope="col">M2-nivå</th>
          <th scope="col">M3-nivå</th>
          <th scope="col">Förhandsvisning</th>
        </tr>
      </thead>
      <tbody>
        @for (rad of rader; track rad.m2; let i = $index) {
          <tr [class.fel]="kontrollerad() && val()[i] !== rad.m3">
            <th scope="row">
              <code>{{ rad.m2 }}</code>
            </th>
            <td>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-label>M3-nivå</mat-label>
                <select
                  matNativeControl
                  [attr.aria-label]="'M3-nivå för ' + rad.m2"
                  (change)="valj(i, $any($event.target).value)"
                >
                  <option value="" disabled [selected]="!val()[i]">Välj</option>
                  @for (n of nivaer; track n) {
                    <option [value]="n" [selected]="val()[i] === n">{{ n }}</option>
                  }
                </select>
              </mat-form-field>
            </td>
            <td>
              <span
                class="preview"
                [style.font]="val()[i] ? 'var(--mat-sys-' + val()[i] + ')' : null"
              >
                {{ rad.exempel }}
              </span>
            </td>
          </tr>
        }
      </tbody>
    </table>

    <p class="feedback" role="status">
      @if (klar()) {
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Alla sex stämmer med Materials mappning. Rubrikerna delas på display och headline,
          subtitle blir title och den minsta texten blir en label-nivå.
        </span>
      } @else {
        <span>{{ ratt() }} av {{ rader.length }} rätt.</span>
        @if (kontrollerad()) {
          <span>De röda raderna stämmer inte än.</span>
        }
      }
    </p>
    <button matButton="outlined" type="button" (click)="kontrollerad.set(true)">
      Visa vilka som är fel
    </button>
  `,
  styles: `
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th,
    td {
      text-align: left;
      padding: 4px 12px 4px 0;
      vertical-align: middle;
    }
    tr.fel th code {
      color: var(--mat-sys-error);
    }
    mat-form-field {
      width: 200px;
    }
    .preview {
      font: var(--mat-sys-body-medium);
      overflow-wrap: anywhere;
    }
    .feedback {
      display: flex;
      align-items: flex-start;
      gap: 6px;
    }
    .feedback mat-icon {
      color: var(--mat-sys-primary);
    }
  `,
})
export class TypographyMapLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly rader = RADER;
  protected readonly nivaer = M3_NIVAER;
  protected readonly val = signal<readonly (string | null)[]>(RADER.map(() => null));
  protected readonly kontrollerad = signal(false);
  protected readonly ratt = computed(() => antalRatt(this.val()));
  protected readonly klar = computed(() => this.ratt() === RADER.length);

  protected valj(i: number, niva: string): void {
    this.val.update((v) => v.map((x, j) => (j === i ? niva : x)));
    const id = this.exerciseId();
    if (id && this.klar()) this.progress.completeExercise(id);
  }
}
