import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';

export interface MallRad {
  readonly kod: string;
  /** Om raden ser ut eller beter sig annorlunda i M3 än teamet tror. */
  readonly rest: boolean;
  readonly forklaring: string;
}

export const MALL: readonly MallRad[] = [
  {
    kod: '<mat-toolbar color="primary">',
    rest: true,
    forklaring:
      'color har ingen effekt i M3. Verktygsraden får surface-färg. Använd ' +
      'mat.toolbar-overrides() om den ska vara primary.',
  },
  {
    kod: '  <h1 class="mat-headline-5">Beställningar</h1>',
    rest: true,
    forklaring:
      'M2-klass. Utan typography-hierarchy med back-compat får rubriken ingen stil. Använd ' +
      'mat-font-headline-md.',
  },
  {
    kod: '  <button matIconButton aria-label="Notiser" matBadge="3">',
    rest: false,
    forklaring: 'M3-direktiv och ett namn för skärmläsare. Badgen är error-färgad som standard.',
  },
  {
    kod: '</mat-toolbar>',
    rest: false,
    forklaring: 'Inget att ändra.',
  },
  {
    kod: '<mat-card class="mat-elevation-z0">',
    rest: true,
    forklaring:
      'Elevationsklasserna hör till M2. Ett kort utan skugga är appearance="outlined" eller ' +
      '"filled" i M3.',
  },
  {
    kod: '  <mat-form-field appearance="outline">',
    rest: false,
    forklaring: 'outline och fill är båda M3-utseenden. Inget att ändra.',
  },
  {
    kod: '  <mat-progress-bar mode="indeterminate" color="warn" />',
    rest: true,
    forklaring:
      'color har ingen effekt i M3; stapeln blir primary. Använd ett tema för området eller ' +
      'mat.progress-bar-overrides().',
  },
  {
    kod: '  <button matButton="filled">Spara</button>',
    rest: false,
    forklaring: 'M3-sättet att skriva en fylld knapp.',
  },
  {
    kod: '  <button mat-raised-button color="accent">Exportera</button>',
    rest: true,
    forklaring:
      'Direktivet fungerar (det blir elevated), men color="accent" ignoreras. Skriv ' +
      'matButton="elevated" och ge knappen tertiary-färg med overrides om den ska sticka ut.',
  },
  {
    kod: '</mat-card>',
    rest: false,
    forklaring: 'Inget att ändra.',
  },
  {
    kod: '<mat-tab-group backgroundColor="primary">',
    rest: true,
    forklaring:
      'backgroundColor stöds bara i M2. Ändra flikarna med tokens som ' +
      'active-indicator-color i mat.tabs-overrides().',
  },
];

export type Resultat = 'klar' | 'saknas' | 'for-manga';

export function bedom(markerade: ReadonlySet<number>): Resultat {
  const saknas = MALL.some((rad, i) => rad.rest && !markerade.has(i));
  const forManga = MALL.some((rad, i) => !rad.rest && markerade.has(i));
  if (forManga) return 'for-manga';
  return saknas ? 'saknas' : 'klar';
}

/**
 * Laboration: en mall från en M2-app. Markera raderna som inte ser ut eller beter sig som avsett
 * i M3, och rätta. Klar när exakt rätt rader är markerade.
 */
@Component({
  selector: 'app-m2-leftovers-lab',
  imports: [MatButtonModule, MatCheckboxModule, MatIconModule],
  template: `
    <ol class="lines" aria-label="bestallningar.html">
      @for (rad of mall; track $index; let i = $index) {
        <li [class.visa]="rattad()" [class.ratt]="rattad() && markerad(i) === rad.rest">
          <mat-checkbox [checked]="markerad(i)" (change)="vaxla(i)">
            <span class="nr">{{ i + 1 }}</span><code>{{ rad.kod }}</code>
          </mat-checkbox>
          @if (rattad() && (rad.rest || markerad(i))) {
            <p class="why">
              @if (markerad(i) === rad.rest) {
                <mat-icon aria-hidden="true">check</mat-icon>
              } @else {
                <mat-icon aria-hidden="true">close</mat-icon>
              }
              <span>{{ rad.forklaring }}</span>
            </p>
          }
        </li>
      }
    </ol>

    <div class="actions">
      <button matButton="tonal" type="button" (click)="rattad.set(true)">Rätta</button>
      <button matButton type="button" (click)="borjaOm()">Börja om</button>
    </div>

    @if (rattad()) {
      <p class="feedback" role="status">
        @switch (resultat()) {
          @case ('klar') {
            <mat-icon aria-hidden="true">check_circle</mat-icon>
            <span>
              Alla M2-rester hittade. Gemensamt för dem: de förutsätter M2:s color-attribut, klasser
              eller inputs, som M3 ignorerar utan varning.
            </span>
          }
          @case ('saknas') {
            <span>Det finns fler rader som beter sig annorlunda i M3. Titta efter attribut.</span>
          }
          @case ('for-manga') {
            <span>Någon markerad rad fungerar som den ska i M3. Läs förklaringarna med kryss.</span>
          }
        }
      </p>
    }
  `,
  styles: `
    .lines {
      list-style: none;
      padding: 8px 0;
      margin: 0 0 12px;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-surface-container);
    }
    li {
      padding: 0 8px;
    }
    .nr {
      display: inline-block;
      width: 2ch;
      margin-right: 8px;
      color: var(--mat-sys-on-surface-variant);
      text-align: right;
    }
    code {
      white-space: pre-wrap;
    }
    .why {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      margin: 0 0 8px 48px;
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-error);
    }
    li.ratt .why {
      color: var(--mat-sys-on-surface-variant);
      mat-icon {
        color: var(--mat-sys-primary);
      }
    }
    .actions {
      display: flex;
      gap: 8px;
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
export class M2LeftoversLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly mall = MALL;
  protected readonly markerade = signal<ReadonlySet<number>>(new Set());
  protected readonly rattad = signal(false);
  protected readonly resultat = computed(() => bedom(this.markerade()));

  constructor() {
    effect(() => {
      const id = this.exerciseId();
      if (id && this.rattad() && this.resultat() === 'klar') this.progress.completeExercise(id);
    });
  }

  protected markerad(i: number): boolean {
    return this.markerade().has(i);
  }

  protected vaxla(i: number): void {
    this.markerade.update((m) => {
      const ny = new Set(m);
      if (ny.has(i)) ny.delete(i);
      else ny.add(i);
      return ny;
    });
  }

  protected borjaOm(): void {
    this.markerade.set(new Set());
    this.rattad.set(false);
  }
}
