import { Component, computed, inject, input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { ProgressService } from '../../../../../../core/progress/progress';
import { CodeBlock } from '../../../../../../shared/code-block/code-block';

export interface Farg {
  readonly id: string;
  readonly css: string;
  /** Färgrollen utan prefix, eller null för en hårdkodad färg. */
  readonly roll: string | null;
}

export const BAKGRUNDER: readonly Farg[] = [
  { id: 'vit', css: '#ffffff', roll: null },
  { id: 'surface-container', css: 'var(--mat-sys-surface-container)', roll: 'surface-container' },
  { id: 'primary-container', css: 'var(--mat-sys-primary-container)', roll: 'primary-container' },
  { id: 'tertiary', css: 'var(--mat-sys-tertiary)', roll: 'tertiary' },
];

export const TEXTFARGER: readonly Farg[] = [
  { id: 'mork', css: '#1d1b20', roll: null },
  { id: 'on-surface', css: 'var(--mat-sys-on-surface)', roll: 'on-surface' },
  {
    id: 'on-primary-container',
    css: 'var(--mat-sys-on-primary-container)',
    roll: 'on-primary-container',
  },
  { id: 'on-tertiary', css: 'var(--mat-sys-on-tertiary)', roll: 'on-tertiary' },
];

/** Vilken text-roll som hör till vilken bakgrund. surface-container har on-surface. */
const PAR: Record<string, string> = {
  'surface-container': 'on-surface',
  'primary-container': 'on-primary-container',
  tertiary: 'on-tertiary',
};

export type Bedomning = 'hardkodad' | 'fel-par' | 'ratt';

export function bedom(bakgrund: Farg, text: Farg): Bedomning {
  if (!bakgrund.roll || !text.roll) return 'hardkodad';
  return PAR[bakgrund.roll] === text.roll ? 'ratt' : 'fel-par';
}

/**
 * Laboration: välj bakgrund och textfärg för en egen banner och se den i ljust och mörkt läge.
 * Övningen är klar när båda är systemvariabler som hör ihop.
 */
@Component({
  selector: 'app-color-role-lab',
  imports: [MatIconModule, MatRadioModule, CodeBlock],
  template: `
    <div class="choices">
      <fieldset>
        <legend>background</legend>
        <mat-radio-group
          aria-label="Bakgrund"
          [value]="bakgrund().id"
          (change)="valjBakgrund($event.value)"
        >
          @for (f of bakgrunder; track f.id) {
            <mat-radio-button [value]="f.id">{{ f.roll ?? f.css }}</mat-radio-button>
          }
        </mat-radio-group>
      </fieldset>
      <fieldset>
        <legend>color</legend>
        <mat-radio-group
          aria-label="Textfärg"
          [value]="text().id"
          (change)="valjText($event.value)"
        >
          @for (f of textfarger; track f.id) {
            <mat-radio-button [value]="f.id">{{ f.roll ?? f.css }}</mat-radio-button>
          }
        </mat-radio-group>
      </fieldset>
    </div>

    <app-code-block language="scss" name="banner.scss" [code]="css()" />

    <div class="previews">
      @for (lage of lagen; track lage.scheme) {
        <div class="preview" [style.color-scheme]="lage.scheme">
          <span class="mode">{{ lage.namn }}</span>
          <div class="banner" [style.background]="bakgrund().css" [style.color]="text().css">
            <mat-icon aria-hidden="true">campaign</mat-icon>
            <span>Nytt kapitel: Angular Material</span>
          </div>
        </div>
      }
    </div>

    <p class="feedback" [class]="bedomning()" role="status">
      @switch (bedomning()) {
        @case ('hardkodad') {
          <span>
            En hårdkodad färg ändras inte med temat. Jämför ljust och mörkt läge: bara färger från
            systemvariabler byter, de hårdkodade är desamma i båda lägena.
          </span>
        }
        @case ('fel-par') {
          <span>
            Båda följer temat, men texten är gjord för en annan bakgrund. Kontrasten är bara
            garanterad mellan en roll och dess <code>on-</code>-roll.
          </span>
        }
        @case ('ratt') {
          <mat-icon aria-hidden="true">check_circle</mat-icon>
          <span>
            Rätt par: <code>{{ bakgrund().roll }}</code> med <code>{{ text().roll }}</code>. Bannern
            följer temat och har god kontrast i båda lägena.
          </span>
        }
      }
    </p>
  `,
  styles: `
    .choices {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
    }
    fieldset {
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 12px;
      margin: 0;
      padding: 4px 8px 8px;
    }
    legend {
      font-family: monospace;
      padding: 0 4px;
    }
    mat-radio-group {
      display: flex;
      flex-direction: column;
    }
    .previews {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 12px;
      margin-top: 12px;
    }
    .preview {
      padding: 12px;
      border-radius: 16px;
      background: var(--mat-sys-surface);
      color: var(--mat-sys-on-surface);
      border: 1px solid var(--mat-sys-outline-variant);
    }
    .mode {
      display: block;
      font: var(--mat-sys-label-medium);
      margin-bottom: 8px;
    }
    .banner {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      border-radius: var(--mat-sys-corner-large);
      font: var(--mat-sys-title-small);
    }
    .feedback {
      display: flex;
      align-items: flex-start;
      gap: 6px;
    }
    .feedback.ratt mat-icon {
      color: var(--mat-sys-primary);
    }
    .feedback.hardkodad,
    .feedback.fel-par {
      color: var(--mat-sys-on-surface-variant);
    }
  `,
})
export class ColorRoleLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly bakgrunder = BAKGRUNDER;
  protected readonly textfarger = TEXTFARGER;
  protected readonly lagen = [
    { scheme: 'light', namn: 'Ljust läge' },
    { scheme: 'dark', namn: 'Mörkt läge' },
  ] as const;

  protected readonly bakgrund = signal(BAKGRUNDER[0]);
  protected readonly text = signal(TEXTFARGER[0]);
  protected readonly bedomning = computed(() => bedom(this.bakgrund(), this.text()));
  protected readonly css = computed(
    () => `.banner {\n  background: ${this.bakgrund().css};\n  color: ${this.text().css};\n}`,
  );

  protected valjBakgrund(id: string): void {
    this.bakgrund.set(BAKGRUNDER.find((f) => f.id === id)!);
    this.kontrollera();
  }

  protected valjText(id: string): void {
    this.text.set(TEXTFARGER.find((f) => f.id === id)!);
    this.kontrollera();
  }

  private kontrollera(): void {
    const id = this.exerciseId();
    if (id && this.bedomning() === 'ratt') this.progress.completeExercise(id);
  }
}
