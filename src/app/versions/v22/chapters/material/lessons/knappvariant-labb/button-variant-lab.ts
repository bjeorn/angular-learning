import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ProgressService } from '../../../../../../core/progress/progress';
import { CodeBlock } from '../../../../../../shared/code-block/code-block';

export type Utseende = 'filled' | 'tonal' | 'outlined' | 'text';

export type Vikt = 'huvud' | 'sekundar' | 'minst';

export interface Handling {
  readonly text: string;
  readonly vikt: Vikt;
}

/** Formulärets knappar, i den ordning de står i förhandsvisningen. */
export const HANDLINGAR: readonly Handling[] = [
  { text: 'Avbryt', vikt: 'minst' },
  { text: 'Förhandsgranska', vikt: 'sekundar' },
  { text: 'Spara utkast', vikt: 'sekundar' },
  { text: 'Publicera', vikt: 'huvud' },
];

export const UTSEENDEN: readonly { readonly value: Utseende; readonly text: string }[] = [
  { value: 'filled', text: 'fylld' },
  { value: 'tonal', text: 'tonad' },
  { value: 'outlined', text: 'konturerad' },
  { value: 'text', text: 'text' },
];

const START: readonly Utseende[] = ['filled', 'filled', 'filled', 'filled'];

/** Vad som är fel med valen, i den ordning det är viktigast att rätta. Tom sträng när allt stämmer. */
export function bedom(val: readonly Utseende[]): string {
  const fyllda = val.filter((v) => v === 'filled').length;
  const huvud = HANDLINGAR.findIndex((h) => h.vikt === 'huvud');
  if (fyllda > 1) {
    return `${fyllda} fyllda knappar tävlar om uppmärksamheten. Bara huvudhandlingen ska vara fylld.`;
  }
  if (val[huvud] !== 'filled') {
    return `${HANDLINGAR[huvud].text} är huvudhandlingen och ska vara den enda fyllda knappen.`;
  }
  const sekundar = HANDLINGAR.find((h, i) => h.vikt === 'sekundar' && val[i] === 'text');
  if (sekundar) {
    return `${sekundar.text} är viktig men sekundär. En textknapp syns för lite: välj tonad eller konturerad.`;
  }
  const minst = HANDLINGAR.find((h, i) => h.vikt === 'minst' && val[i] !== 'text');
  if (minst) {
    return `${minst.text} är minst viktig och ska synas minst: välj textknapp.`;
  }
  return '';
}

/**
 * Laboration: ett formulär med fyra knappar där du väljer utseende för varje knapp och ser
 * resultatet med riktiga Material-knappar. Övningen är klar när knapparna följer handlingarnas vikt.
 */
@Component({
  selector: 'app-button-variant-lab',
  imports: [
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    CodeBlock,
  ],
  template: `
    <section class="preview" aria-labelledby="knappvariant-rubrik">
      <p class="title" id="knappvariant-rubrik">Förhandsvisning: nytt inlägg</p>
      <mat-form-field appearance="outline">
        <mat-label>Rubrik</mat-label>
        <input matInput value="Nyheter i Material 22" />
        <mat-hint>Visas överst i inlägget.</mat-hint>
      </mat-form-field>
      <div class="actions">
        @for (handling of handlingar; track handling.text; let i = $index) {
          <button type="button" [matButton]="val()[i]">{{ handling.text }}</button>
        }
      </div>
    </section>

    <table>
      <thead>
        <tr>
          <th scope="col">Knapp</th>
          <th scope="col">Utseende</th>
        </tr>
      </thead>
      <tbody>
        @for (handling of handlingar; track handling.text; let i = $index) {
          <tr>
            <th scope="row">{{ handling.text }}</th>
            <td>
              <mat-button-toggle-group
                [attr.aria-label]="'Utseende för ' + handling.text"
                [value]="val()[i]"
                (change)="valj(i, $event.value)"
              >
                @for (u of utseenden; track u.value) {
                  <mat-button-toggle [value]="u.value">{{ u.text }}</mat-button-toggle>
                }
              </mat-button-toggle-group>
            </td>
          </tr>
        }
      </tbody>
    </table>

    <app-code-block language="html" name="inlagg.html" [code]="html()" />

    <p class="feedback" role="status">
      @if (klar()) {
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Rätt. En fylld knapp för huvudhandlingen, tonad eller konturerad för de sekundära och en
          textknapp för Avbryt. Ögat hittar direkt vad formuläret är till för.
        </span>
      } @else {
        <span>{{ tips() }}</span>
      }
    </p>

    <button matButton type="button" (click)="borjaOm()">Börja om</button>
  `,
  styles: `
    .preview {
      padding: 16px;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-surface-container-low);
      .title {
        margin: 0 0 12px;
        font: var(--mat-sys-title-small);
      }
      mat-form-field {
        width: 100%;
      }
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 8px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0;
    }
    th,
    td {
      text-align: left;
      padding: 6px 8px;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
      vertical-align: middle;
    }
    th[scope='row'] {
      font-weight: 500;
      white-space: nowrap;
    }
    .feedback {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      mat-icon {
        color: var(--mat-sys-primary);
      }
    }
  `,
})
export class ButtonVariantLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly handlingar = HANDLINGAR;
  protected readonly utseenden = UTSEENDEN;
  protected readonly val = signal<readonly Utseende[]>(START);

  protected readonly tips = computed(() => bedom(this.val()));
  protected readonly klar = computed(() => this.tips() === '');

  protected readonly html = computed(() =>
    [
      '<div class="actions">',
      ...HANDLINGAR.map((h, i) => {
        const v = this.val()[i];
        const attr = v === 'text' ? 'matButton' : `matButton="${v}"`;
        return `  <button ${attr}>${h.text}</button>`;
      }),
      '</div>',
    ].join('\n'),
  );

  protected valj(index: number, utseende: Utseende): void {
    this.val.update((v) => v.map((u, i) => (i === index ? utseende : u)));
    const id = this.exerciseId();
    if (id && this.klar()) this.progress.completeExercise(id);
  }

  protected borjaOm(): void {
    this.val.set(START);
  }
}
