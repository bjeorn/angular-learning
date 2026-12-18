import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ProgressService } from '../../../../../../core/progress/progress';

export const YTOR: readonly string[] = [
  'surface',
  'surface-container-low',
  'surface-container',
  'surface-container-high',
  'surface-container-highest',
  'inverse-surface',
  'primary-container',
];

export interface Del {
  readonly namn: string;
  readonly text: string;
  /** Ytan som Material 22 själv använder för komponenten (komponentens m3-tokens). */
  readonly yta: string;
}

export const DELAR: readonly Del[] = [
  { namn: 'Outlined card', text: 'Kort med ram', yta: 'surface' },
  { namn: 'Elevated card', text: 'Kort med skugga', yta: 'surface-container-low' },
  { namn: 'Meny', text: 'Byt namn · Flytta · Ta bort', yta: 'surface-container' },
  { namn: 'Datumväljare', text: 'December 2026', yta: 'surface-container-high' },
  { namn: 'Filled card', text: 'Fyllt kort', yta: 'surface-container-highest' },
  { namn: 'Snackbar', text: 'Beställningen sparades', yta: 'inverse-surface' },
];

/** Textfärgen som hör till en yta. */
export function textroll(yta: string): string {
  if (yta === 'inverse-surface') return 'inverse-on-surface';
  if (yta === 'primary-container') return 'on-primary-container';
  return 'on-surface';
}

export function antalRatt(val: readonly (string | null)[]): number {
  return DELAR.filter((del, i) => val[i] === del.yta).length;
}

/**
 * Laboration: välj samma yta som Materials egna komponenter använder, för egna komponenter som
 * ska passa in. Förhandsvisningen visar valen på sidans bakgrund i ljust och mörkt läge.
 */
@Component({
  selector: 'app-surface-lab',
  imports: [MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule],
  template: `
    <div class="choices">
      @for (del of delar; track del.namn; let i = $index) {
        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>{{ del.namn }}</mat-label>
          <select
            matNativeControl
            [attr.aria-label]="'Yta för ' + del.namn"
            (change)="valj(i, $any($event.target).value)"
          >
            <option value="" disabled [selected]="!val()[i]">Välj yta</option>
            @for (y of ytor; track y) {
              <option [value]="y" [selected]="val()[i] === y">{{ y }}</option>
            }
          </select>
        </mat-form-field>
      }
    </div>

    <div class="previews">
      @for (lage of lagen; track lage.scheme) {
        <div class="page" [style.color-scheme]="lage.scheme">
          <span class="mode">{{ lage.namn }} · sidan är surface</span>
          @for (del of delar; track del.namn; let i = $index) {
            <div
              class="part"
              [class.fel]="kontrollerad() && val()[i] !== del.yta"
              [style.background]="val()[i] ? 'var(--mat-sys-' + val()[i] + ')' : null"
              [style.color]="val()[i] ? 'var(--mat-sys-' + textroll(val()[i]!) + ')' : null"
            >
              <span class="label">{{ del.namn }}</span>
              <span>{{ del.text }}</span>
            </div>
          }
        </div>
      }
    </div>

    <p class="feedback" role="status">
      @if (klar()) {
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Samma ytor som Material 22. Ju mer en yta ska framträda, eller ju högre den ligger, desto
          högre surface-container-nivå. Korta besked som snackbaren använder inverse-surface för att
          sticka ut i båda lägena.
        </span>
      } @else {
        <span>{{ ratt() }} av {{ delar.length }} rätt.</span>
      }
    </p>
    <button matButton="outlined" type="button" (click)="kontrollerad.set(true)">
      Visa vilka som är fel
    </button>
  `,
  styles: `
    .choices {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 12px;
    }
    .previews {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 12px;
      margin: 16px 0 8px;
    }
    .page {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 12px;
      border-radius: var(--mat-sys-corner-large);
      background: var(--mat-sys-surface);
      color: var(--mat-sys-on-surface);
      border: 1px solid var(--mat-sys-outline-variant);
    }
    .mode {
      font: var(--mat-sys-label-medium);
    }
    .part {
      display: flex;
      flex-direction: column;
      padding: 8px 12px;
      border-radius: var(--mat-sys-corner-medium);
      border: 1px dashed var(--mat-sys-outline-variant);
      font: var(--mat-sys-body-medium);
    }
    .part.fel {
      border: 2px solid var(--mat-sys-error);
    }
    .label {
      font: var(--mat-sys-label-small);
      opacity: 0.8;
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
export class SurfaceLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly delar = DELAR;
  protected readonly ytor = YTOR;
  protected readonly textroll = textroll;
  protected readonly lagen = [
    { scheme: 'light', namn: 'Ljust läge' },
    { scheme: 'dark', namn: 'Mörkt läge' },
  ] as const;
  protected readonly val = signal<readonly (string | null)[]>(DELAR.map(() => null));
  protected readonly kontrollerad = signal(false);
  protected readonly ratt = computed(() => antalRatt(this.val()));
  protected readonly klar = computed(() => this.ratt() === DELAR.length);

  protected valj(i: number, yta: string): void {
    this.val.update((v) => v.map((x, j) => (j === i ? yta : x)));
    const id = this.exerciseId();
    if (id && this.klar()) this.progress.completeExercise(id);
  }
}
