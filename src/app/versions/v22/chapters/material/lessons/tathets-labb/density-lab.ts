import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ProgressService } from '../../../../../../core/progress/progress';

export interface Tathet {
  readonly varde: number;
  /** Knapphöjd och fälthöjd i px, från Materials M3-tokens. */
  readonly knapp: number;
  readonly falt: number;
  /** Om det fyllda fältet visar sin flytande etikett. */
  readonly etikett: boolean;
  /** Om knappar och kryssrutor har kvar sin osynliga touch target på 48px. */
  readonly touch: boolean;
}

/**
 * Täthet 0 till -3. -4 och -5 ger ännu lägre fält (40 och 36px), knapparna stannar på 28px.
 * Värdena kommer från button/_m3-button.scss och form-field/_m3-form-field.scss i Material 22. */
export const TATHETER: readonly Tathet[] = [
  { varde: 0, knapp: 40, falt: 56, etikett: true, touch: true },
  { varde: -1, knapp: 36, falt: 52, etikett: true, touch: true },
  { varde: -2, knapp: 32, falt: 48, etikett: false, touch: false },
  { varde: -3, knapp: 28, falt: 44, etikett: false, touch: false },
];

/** Den tätaste nivån som behåller etiketten i fyllda fält och touch targets. */
export const MAL = Math.min(...TATHETER.filter((t) => t.etikett && t.touch).map((t) => t.varde));

/**
 * Laboration: ändra tätheten för ett område och se vad som händer med riktiga Material-
 * komponenter. Klar när man hittat den tätaste nivån som inte tar bort något.
 */
@Component({
  selector: 'app-density-lab',
  imports: [
    MatButtonModule,
    MatButtonToggleModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  templateUrl: './density-lab.html',
  styleUrl: './density-lab.scss',
})
export class DensityLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly tatheter = TATHETER;
  protected readonly varde = signal(0);
  protected readonly vald = computed(() => TATHETER.find((t) => t.varde === this.varde())!);
  protected readonly klass = computed(() => `preview d${-this.varde()}`);
  protected readonly kod = computed(
    () => `.kompakt {\n  @include mat.theme((density: ${this.varde()}));\n}`,
  );

  protected valj(varde: number): void {
    this.varde.set(varde);
    const id = this.exerciseId();
    if (id && varde === MAL) this.progress.completeExercise(id);
  }
}
