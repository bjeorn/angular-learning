import { Component, computed, inject, input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ProgressService } from '../../../../../../core/progress/progress';

export type Utfall = 'haller' | 'sonder' | 'fel-sak';

export interface Fraga {
  readonly id: string;
  readonly kod: string;
  /** Utfallet efter ändringen. Före ändringen går alla igenom. */
  readonly efter: Utfall;
  readonly forklaring: string;
}

export interface Uppgift {
  readonly id: string;
  readonly titel: string;
  readonly fragor: readonly Fraga[];
}

export const UPPGIFTER: readonly Uppgift[] = [
  {
    id: 'klicka',
    titel: 'Klicka på Spara',
    fragor: [
      {
        id: 'klass',
        kod: "el.querySelector('.mdc-button__label')",
        efter: 'sonder',
        forklaring: 'Klassen är intern och har bytt namn i den nya versionen.',
      },
      {
        id: 'index',
        kod: "el.querySelectorAll('button')[1]",
        efter: 'sonder',
        forklaring: 'Den nya Avbryt-knappen ligger före, så index 1 är fel knapp.',
      },
      {
        id: 'harness',
        kod: "loader.getHarness(MatButtonHarness.with({ text: 'Spara' }))",
        efter: 'haller',
        forklaring: 'Harnessen hittar knappen på texten, oavsett DOM och ordning.',
      },
    ],
  },
  {
    id: 'fel',
    titel: 'Läs felet för e-post',
    fragor: [
      {
        id: 'klass',
        kod: "el.querySelector('.mat-mdc-form-field-error')",
        efter: 'sonder',
        forklaring: 'Intern klass. Den finns inte kvar efter uppdateringen.',
      },
      {
        id: 'mat-error',
        kod: "el.querySelector('mat-error')",
        efter: 'sonder',
        forklaring:
          'Det nya namnfältet före e-post visar också ett fel, så det felet hittas först.',
      },
      {
        id: 'harness',
        kod:
          "(await loader.getHarness(MatFormFieldHarness.with({ floatingLabelText: 'E-post' })))" +
          '.getTextErrors()',
        efter: 'haller',
        forklaring: 'Fältet väljs på sin etikett, så felet hör alltid till rätt fält.',
      },
    ],
  },
  {
    id: 'inaktiv',
    titel: 'Kontrollera att Spara är inaktiv',
    fragor: [
      {
        id: 'klass',
        kod: "knapp.classList.contains('mat-mdc-button-disabled')",
        efter: 'sonder',
        forklaring: 'Intern klass för utseendet, inte en del av API:t.',
      },
      {
        id: 'intern',
        kod: '(fixture.componentInstance as any).form().invalid()',
        efter: 'fel-sak',
        forklaring:
          'Testar formuläret i stället för knappen. Glöms [disabled] i mallen ' + 'märks det inte.',
      },
      {
        id: 'harness',
        kod: 'await sparaKnapp.isDisabled()',
        efter: 'haller',
        forklaring: 'Frågar knappen själv, som användaren upplever den.',
      },
    ],
  },
];

/**
 * Laboration: välj hur testet hittar saker i en Material-komponent och se vad som håller efter
 * en uppdatering och en ändrad design. Övningen är klar när alla tre håller efteråt.
 */
@Component({
  selector: 'app-selector-lab',
  imports: [MatIconModule, MatRadioModule, MatSlideToggleModule],
  template: `
    <mat-slide-toggle [checked]="efter()" (change)="visaEfter($event.checked)">
      Efter en tänkt uppdatering av Material, en ny Avbryt-knapp före Spara och ett nytt namnfält
      med eget felmeddelande före e-post
    </mat-slide-toggle>

    @for (uppgift of uppgifter; track uppgift.id; let i = $index) {
      <fieldset>
        <legend>{{ uppgift.titel }}</legend>
        <mat-radio-group
          [attr.aria-label]="uppgift.titel"
          [value]="val()[i]"
          (change)="valj(i, $event.value)"
        >
          @for (fraga of uppgift.fragor; track fraga.id) {
            <mat-radio-button [value]="fraga.id"
              ><code>{{ fraga.kod }}</code></mat-radio-button
            >
          }
        </mat-radio-group>
        @if (resultat()[i]; as r) {
          <p class="utfall" [class]="r.utfall">
            <mat-icon aria-hidden="true">{{ ikon(r.utfall) }}</mat-icon>
            <span>
              <strong>{{ rubrik(r.utfall) }}.</strong>
              @if (efter()) {
                {{ r.forklaring }}
              }
            </span>
          </p>
        }
      </fieldset>
    }

    <p class="goal" role="status">
      @if (klar()) {
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Alla tre testerna håller efter ändringen och testar det användaren ser. Harnesses är
          Materials publika API för tester och följer med när DOM:en ändras.
        </span>
      }
    </p>
  `,
  styles: `
    fieldset {
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 12px;
      margin: 12px 0 0;
      padding: 4px 8px 8px;
    }
    legend {
      font-weight: 500;
      padding: 0 4px;
    }
    mat-radio-group {
      display: flex;
      flex-direction: column;
    }
    code {
      word-break: break-word;
    }
    .utfall {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      margin: 4px 0 0;
    }
    .utfall.haller mat-icon,
    .goal mat-icon {
      color: var(--mat-sys-primary);
    }
    .utfall.sonder {
      color: var(--mat-sys-error);
    }
    .utfall.fel-sak mat-icon {
      color: var(--mat-sys-tertiary);
    }
    .goal {
      display: flex;
      align-items: flex-start;
      gap: 6px;
    }
  `,
})
export class SelectorLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly uppgifter = UPPGIFTER;
  protected readonly val = signal<readonly (string | null)[]>([null, null, null]);
  protected readonly efter = signal(false);

  protected readonly resultat = computed(() =>
    UPPGIFTER.map((u, i) => {
      const fraga = u.fragor.find((f) => f.id === this.val()[i]);
      if (!fraga) return null;
      const utfall: Utfall = this.efter() ? fraga.efter : 'haller';
      return { utfall, forklaring: fraga.forklaring };
    }),
  );

  protected readonly klar = computed(
    () => this.efter() && this.resultat().every((r) => r?.utfall === 'haller'),
  );

  protected ikon(utfall: Utfall): string {
    return utfall === 'haller' ? 'check_circle' : utfall === 'sonder' ? 'cancel' : 'help';
  }

  protected rubrik(utfall: Utfall): string {
    if (!this.efter()) return 'Går igenom';
    return utfall === 'haller'
      ? 'Går igenom'
      : utfall === 'sonder'
        ? 'Går sönder'
        : 'Går igenom, men testar fel sak';
  }

  protected valj(index: number, id: string): void {
    this.val.update((v) => v.map((x, i) => (i === index ? id : x)));
    this.kontrollera();
  }

  protected visaEfter(on: boolean): void {
    this.efter.set(on);
    this.kontrollera();
  }

  private kontrollera(): void {
    const id = this.exerciseId();
    if (id && this.klar()) this.progress.completeExercise(id);
  }
}
