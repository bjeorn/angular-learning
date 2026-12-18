import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ProgressService } from '../../../../../../core/progress/progress';
import { CodeBlock } from '../../../../../../shared/code-block/code-block';

export type Namnkalla = 'inget' | 'title' | 'aria-label';

export interface Knapp {
  readonly ikon: string;
  readonly text: string;
}

export const KNAPPAR: readonly Knapp[] = [
  { ikon: 'edit', text: 'Redigera' },
  { ikon: 'delete', text: 'Ta bort' },
  { ikon: 'share', text: 'Dela' },
];

/**
 * Det tillgängliga namnet, förenklat enligt accname: aria-label först, sedan innehållet och sist
 * title. Ikonens innehåll är ligaturen, som bara räknas om ikonen inte är dold.
 */
export function tillgangligtNamn(knapp: Knapp, kalla: Namnkalla, ikonSynlig: boolean): string {
  if (kalla === 'aria-label') return knapp.text;
  if (ikonSynlig) return knapp.ikon;
  if (kalla === 'title') return knapp.text;
  return '';
}

/**
 * Laboration: tre ikonknappar där du väljer hur de får sitt namn och ser vad en skärmläsare
 * skulle säga. Övningen är klar när alla tre har ett svenskt namn från aria-label.
 */
@Component({
  selector: 'app-accessible-name-lab',
  imports: [MatButtonModule, MatButtonToggleModule, MatIconModule, MatSlideToggleModule, CodeBlock],
  template: `
    <div class="toolbar" role="toolbar" aria-label="Förhandsvisning">
      @for (knapp of knappar; track knapp.ikon; let i = $index) {
        <button
          matIconButton
          type="button"
          [attr.aria-label]="kallor()[i] === 'aria-label' ? knapp.text : null"
          [attr.title]="kallor()[i] === 'title' ? knapp.text : null"
        >
          <mat-icon [attr.aria-hidden]="ikonSynlig() ? 'false' : 'true'">{{ knapp.ikon }}</mat-icon>
        </button>
      }
    </div>

    <mat-slide-toggle [checked]="ikonSynlig()" (change)="ikonSynlig.set($event.checked)">
      <code>aria-hidden="false"</code> på ikonerna
    </mat-slide-toggle>

    <table>
      <thead>
        <tr>
          <th scope="col">Knapp</th>
          <th scope="col">Namnet kommer från</th>
          <th scope="col">Skärmläsaren säger</th>
        </tr>
      </thead>
      <tbody>
        @for (knapp of knappar; track knapp.ikon; let i = $index) {
          <tr>
            <th scope="row">
              <mat-icon aria-hidden="true">{{ knapp.ikon }}</mat-icon>
              <span>{{ knapp.text }}</span>
            </th>
            <td>
              <mat-button-toggle-group
                [attr.aria-label]="'Namn för ' + knapp.text"
                [value]="kallor()[i]"
                (change)="valj(i, $event.value)"
              >
                <mat-button-toggle value="inget">inget</mat-button-toggle>
                <mat-button-toggle value="title">title</mat-button-toggle>
                <mat-button-toggle value="aria-label">aria-label</mat-button-toggle>
              </mat-button-toggle-group>
            </td>
            <td class="said" [class.missing]="!namn()[i]">{{ upplasning(namn()[i]) }}</td>
          </tr>
        }
      </tbody>
    </table>

    <app-code-block language="html" name="verktyg.html" [code]="html()" />

    <p class="feedback" role="status">
      @if (klar()) {
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Alla tre knapparna har ett svenskt namn från <code>aria-label</code>. Vill du också visa
          namnet för den som ser, lägg till <code>matTooltip</code> med samma text.
        </span>
      } @else {
        <span>{{ tips() }}</span>
      }
    </p>
  `,
  styles: `
    .toolbar {
      display: flex;
      gap: 4px;
      padding: 4px;
      margin-bottom: 8px;
      border-radius: var(--mat-sys-corner-full);
      background: var(--mat-sys-surface-container);
      width: fit-content;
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
      mat-icon {
        vertical-align: middle;
        margin-right: 6px;
      }
    }
    .said {
      font-family: monospace;
    }
    .said.missing {
      color: var(--mat-sys-error);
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
export class AccessibleNameLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly knappar = KNAPPAR;
  protected readonly kallor = signal<readonly Namnkalla[]>(['inget', 'inget', 'inget']);
  protected readonly ikonSynlig = signal(false);

  protected readonly namn = computed(() =>
    KNAPPAR.map((k, i) => tillgangligtNamn(k, this.kallor()[i], this.ikonSynlig())),
  );
  protected readonly klar = computed(() => this.kallor().every((k) => k === 'aria-label'));

  protected readonly tips = computed(() => {
    const kallor = this.kallor();
    if (this.namn().some((n) => !n)) {
      return 'En knapp utan namn läses bara upp som "knapp". mat-icon är dold för skärmläsare.';
    }
    if (this.namn().some((n, i) => n === KNAPPAR[i].ikon)) {
      return 'Ligaturen blir namnet när ikonen inte är dold: engelska ord som "delete".';
    }
    if (kallor.includes('title')) {
      return 'title ger ett namn, men tooltipen syns inte vid tangentbord eller pekskärm. Använd aria-label.';
    }
    return '';
  });

  protected readonly html = computed(() =>
    KNAPPAR.map((k, i) => {
      const kalla = this.kallor()[i];
      const attr = kalla === 'inget' ? '' : ` ${kalla}="${k.text}"`;
      const hidden = this.ikonSynlig() ? ' aria-hidden="false"' : '';
      return `<button matIconButton${attr}>\n  <mat-icon${hidden}>${k.ikon}</mat-icon>\n</button>`;
    }).join('\n'),
  );

  protected upplasning(namn: string): string {
    return namn ? `"${namn}, knapp"` : '"knapp"';
  }

  protected valj(index: number, kalla: Namnkalla): void {
    this.kallor.update((k) => k.map((v, i) => (i === index ? kalla : v)));
    const id = this.exerciseId();
    if (id && this.klar()) this.progress.completeExercise(id);
  }
}
