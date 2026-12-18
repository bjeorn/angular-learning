import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { ProgressService } from '../../../../../../core/progress/progress';

export interface MigrationOption {
  readonly id: string;
  readonly code: string;
  /** Förklaringen som visas när alternativet väljs. */
  readonly why: string;
}

export interface MigrationCard {
  readonly id: string;
  /** Kod med reactive forms. */
  readonly before: string;
  /** Vad koden ska åstadkomma, i en mening. */
  readonly goal: string;
  readonly options: readonly MigrationOption[];
  readonly correct: string;
}

export const CARDS: readonly MigrationCard[] = [
  {
    id: 'patch',
    before: "this.kund.patchValue({ namn: 'Ada' });",
    goal: 'Ändra ett fält från kod.',
    correct: 'b',
    options: [
      {
        id: 'a',
        code: "this.kund().patchValue({ namn: 'Ada' });",
        why: 'Fältets tillstånd har ingen patchValue. Värden ändras i modellen.',
      },
      {
        id: 'b',
        code: "this.modell.update((v) => ({ ...v, namn: 'Ada' }));",
        why:
          'Rätt. Modellen är källan till sanningen. this.kund.namn().value.set(...) fungerar ' +
          'också för ett enskilt fält.',
      },
      {
        id: 'c',
        code: "this.kund().reset({ namn: 'Ada' });",
        why: 'reset() ersätter hela värdet och nollställer touched och dirty. Det är inte en patch.',
      },
    ],
  },
  {
    id: 'summa',
    before:
      'summa$ = this.order.valueChanges.pipe(\n' + '  map((v) => v.antal * v.styckpris),\n' + ');',
    goal: 'Visa en summa som följer formuläret.',
    correct: 'a',
    options: [
      {
        id: 'a',
        code: 'summa = computed(() => this.modell().antal * this.modell().styckpris);',
        why: 'Rätt. Ett värde som räknas fram ur modellen är ett computed().',
      },
      {
        id: 'b',
        code:
          'summa = signal(0);\n' +
          'constructor() {\n' +
          '  effect(() => this.summa.set(this.modell().antal * this.modell().styckpris));\n' +
          '}',
        why: 'Fungerar, men ett effect som skriver till en signal är ett omvägs-computed.',
      },
      {
        id: 'c',
        code: 'summa$ = this.order().value.pipe(map((v) => v.antal * v.styckpris));',
        why: 'value() är en signal, inte en Observable. Den har ingen pipe().',
      },
    ],
  },
  {
    id: 'disable',
    before:
      'typ.valueChanges.subscribe((typ) =>\n' +
      "  typ === 'villa' ? portkod.disable() : portkod.enable(),\n" +
      ');',
    goal: 'Lås portkoden för villor.',
    correct: 'c',
    options: [
      {
        id: 'a',
        code: '<input [formField]="f.portkod" [disabled]="typ() === \'villa\'" />',
        why:
          'Kompilatorn stoppar [disabled] bredvid [formField] med felet NG8022. Det är schemat ' +
          'som avgör om fältet är inaktiverat.',
      },
      {
        id: 'b',
        code:
          'effect(() =>\n' +
          "  this.f.portkod().disabled.set(this.modell().typ === 'villa'),\n" +
          ');',
        why: 'disabled() går bara att läsa. Det finns ingen set().',
      },
      {
        id: 'c',
        code:
          'disabled(s.portkod, {\n' +
          "  when: ({ valueOf }) => valueOf(s.typ) === 'villa',\n" +
          '});',
        why: 'Rätt. En regel i schemat som räknas om när typen ändras.',
      },
    ],
  },
  {
    id: 'validators',
    before:
      "if (land === 'SE') postnr.setValidators(Validators.required);\n" +
      'else postnr.clearValidators();\n' +
      'postnr.updateValueAndValidity();',
    goal: 'Kräv postnummer bara i Sverige.',
    correct: 'a',
    options: [
      {
        id: 'a',
        code: "required(s.postnr, { when: ({ valueOf }) => valueOf(s.land) === 'SE' });",
        why:
          'Rätt. Villkoret är en del av regeln. Flera regler med samma villkor kan samlas med ' +
          'applyWhen().',
      },
      {
        id: 'b',
        code: "if (this.modell().land === 'SE') required(s.postnr);",
        why: 'Schemafunktionen körs bara en gång, när formuläret skapas. Ett if där läses aldrig om.',
      },
      {
        id: 'c',
        code: "required(s.postnr);\nhidden(s.land, { when: ({ value }) => value() !== 'SE' });",
        why: 'Det döljer landet, inte kravet på postnummer.',
      },
    ],
  },
  {
    id: 'reset',
    before: 'this.kund.reset();',
    goal: 'Börja om med startvärdena och ett orört formulär.',
    correct: 'b',
    options: [
      {
        id: 'a',
        code: 'this.kund().reset();',
        why: 'Utan argument nollställs bara touched och dirty. Värdena står kvar.',
      },
      {
        id: 'b',
        code: 'this.kund().reset(START);',
        why: 'Rätt. Nya värden och nollställt tillstånd i ett anrop.',
      },
      {
        id: 'c',
        code: 'this.modell.set(START);',
        why: 'Värdena blir rätt, men fälten är fortfarande touched och dirty.',
      },
    ],
  },
  {
    id: 'array',
    before: 'this.order.controls.rader.push(new FormGroup({ /* ... */ }));',
    goal: 'Lägg till en orderrad.',
    correct: 'c',
    options: [
      {
        id: 'a',
        code: 'this.order.rader.push(ny);',
        why: 'Fältträdet går att läsa och loopa över, men det har ingen push(). Ändra modellen.',
      },
      {
        id: 'b',
        code: 'this.modell().rader.push(ny);',
        why: 'Arrayen ändras på plats, så signalen märker inget och fältträdet uppdateras inte.',
      },
      {
        id: 'c',
        code: 'this.modell.update((v) => ({ ...v, rader: [...v.rader, ny] }));',
        why: 'Rätt. En ny array i modellen ger en ny rad i fältträdet.',
      },
    ],
  },
];

/**
 * Laboration: översätt kod från reactive forms till Signal Forms. Övningen är klar när alla
 * kort har rätt svar.
 */
@Component({
  selector: 'app-migration-lab',
  imports: [MatButtonModule, MatIconModule, MatRadioModule],
  template: `
    @for (card of cards; track card.id; let i = $index) {
      <fieldset>
        <legend>{{ i + 1 }}. {{ card.goal }}</legend>
        <p class="label">Reactive forms</p>
        <pre class="before"><code>{{ card.before }}</code></pre>
        <p class="label">Signal Forms</p>
        <mat-radio-group
          [attr.aria-label]="'Kort ' + (i + 1) + ': ' + card.goal"
          [value]="picked()[card.id] ?? null"
          (change)="pick(card.id, $event.value)"
        >
          @for (option of card.options; track option.id) {
            <mat-radio-button [value]="option.id">
              <pre><code>{{ option.code }}</code></pre>
            </mat-radio-button>
          }
        </mat-radio-group>
        @if (chosen(card); as option) {
          <p class="feedback" [class.wrong]="option.id !== card.correct">
            <mat-icon aria-hidden="true">{{
              option.id === card.correct ? 'check_circle' : 'cancel'
            }}</mat-icon>
            <span>{{ option.why }}</span>
          </p>
        }
      </fieldset>
    }

    <div class="actions">
      <button matButton type="button" (click)="reset()">Börja om</button>
    </div>

    <p class="goal" role="status">
      @if (done()) {
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Alla rätt. Värden ändras i modellen, det som räknas fram blir <code>computed()</code> och
          det som förr gjordes i prenumerationer blir regler med <code>when</code>.
        </span>
      } @else {
        <span>{{ correctCount() }} av {{ cards.length }} rätt.</span>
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
    .label {
      margin: 8px 0 4px;
      font-size: 0.85em;
      color: var(--mat-sys-on-surface-variant);
    }
    pre {
      margin: 0;
      white-space: pre-wrap;
      word-break: break-word;
      font-size: 0.9em;
    }
    .before {
      padding: 8px 10px;
      border-radius: 8px;
      background: var(--mat-sys-surface-container);
    }
    mat-radio-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .feedback,
    .goal {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      margin: 4px 0 0;
    }
    .feedback mat-icon,
    .goal mat-icon {
      color: var(--mat-sys-primary);
    }
    .feedback.wrong mat-icon {
      color: var(--mat-sys-error);
    }
    .actions {
      margin-top: 12px;
    }
  `,
})
export class MigrationLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly cards = CARDS;
  protected readonly picked = signal<Readonly<Record<string, string>>>({});

  protected readonly correctCount = computed(
    () => CARDS.filter((c) => this.picked()[c.id] === c.correct).length,
  );
  protected readonly done = computed(() => this.correctCount() === CARDS.length);

  protected chosen(card: MigrationCard): MigrationOption | undefined {
    const id = this.picked()[card.id];
    return card.options.find((o) => o.id === id);
  }

  protected pick(card: string, option: string): void {
    this.picked.update((p) => ({ ...p, [card]: option }));
    const id = this.exerciseId();
    if (id && this.done()) this.progress.completeExercise(id);
  }

  protected reset(): void {
    this.picked.set({});
  }
}
