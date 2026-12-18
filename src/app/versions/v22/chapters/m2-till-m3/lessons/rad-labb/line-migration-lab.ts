import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { CodeLanguage } from '../../../../../../core/models/lesson.model';
import { ProgressService } from '../../../../../../core/progress/progress';
import { CodeBlock } from '../../../../../../shared/code-block/code-block';

export interface Alternativ {
  readonly id: string;
  /** Koden raden får med det här alternativet, eller null om raden tas bort. */
  readonly kod: string | null;
}

export interface MigreringsRad {
  /** Raden som den ser ut i M2-koden. */
  readonly fore: string;
  readonly alternativ: readonly Alternativ[];
  readonly ratt: string;
  /** Visas när raden är rätt: varför. */
  readonly forklaring: string;
}

export interface Migreringsuppgift {
  readonly filnamn: string;
  readonly language: CodeLanguage;
  /** Rader som står före och efter de rader som ska migreras, oförändrade. */
  readonly fore?: string;
  readonly efter?: string;
  readonly rader: readonly MigreringsRad[];
  /** Visas när allt är rätt. */
  readonly klar: string;
}

/** Bygger koden efter migreringen. Rader som tas bort hoppas över. */
export function byggKod(uppgift: Migreringsuppgift, val: readonly (string | null)[]): string {
  const rader = uppgift.rader.flatMap((rad, i) => {
    const alt = rad.alternativ.find((a) => a.id === val[i]);
    if (!alt) return [rad.fore];
    return alt.kod === null ? [] : [alt.kod];
  });
  return [uppgift.fore, ...rader, uppgift.efter].filter((r) => r !== undefined).join('\n');
}

export function antalRatt(uppgift: Migreringsuppgift, val: readonly (string | null)[]): number {
  return uppgift.rader.filter((rad, i) => val[i] === rad.ratt).length;
}

/**
 * Laboration: en M2-fil där varje rad ska bytas, behållas eller tas bort. Koden under listan visar
 * resultatet. Används av omslagen i `line-migration-exercises.ts`.
 */
@Component({
  selector: 'app-line-migration-lab',
  imports: [MatButtonModule, MatIconModule, MatRadioModule, CodeBlock],
  template: `
    <ol class="rows">
      @for (rad of uppgift().rader; track $index; let i = $index) {
        <li [class.ratt]="valt(i) === rad.ratt">
          <p class="before">
            <span class="tag">M2</span><code>{{ rad.fore.trim() }}</code>
          </p>
          <mat-radio-group
            [attr.aria-label]="'Ersätt ' + rad.fore.trim()"
            [value]="valt(i)"
            (change)="valj(i, $event.value)"
          >
            @for (alt of rad.alternativ; track alt.id) {
              <mat-radio-button [value]="alt.id">
                @if (alt.kod === null) {
                  <em>Ta bort raden</em>
                } @else {
                  <code>{{ alt.kod.trim() }}</code>
                }
              </mat-radio-button>
            }
          </mat-radio-group>
          @if (valt(i) === rad.ratt) {
            <p class="why">
              <mat-icon aria-hidden="true">check</mat-icon><span>{{ rad.forklaring }}</span>
            </p>
          } @else if (valt(i) !== null) {
            <p class="why wrong"><span>Inte riktigt. Läs raden igen och tänk M3.</span></p>
          }
        </li>
      }
    </ol>

    <app-code-block [language]="uppgift().language" [name]="uppgift().filnamn" [code]="kod()" />

    <p class="feedback" role="status">
      @if (klar()) {
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>{{ uppgift().klar }}</span>
      } @else {
        <span>{{ ratt() }} av {{ uppgift().rader.length }} rader rätt.</span>
      }
    </p>

    <button matButton type="button" (click)="borjaOm()">Börja om</button>
  `,
  styles: `
    .rows {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 0;
      margin: 0 0 12px;
      list-style: none;
    }
    li {
      padding: 8px 12px;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: var(--mat-sys-corner-medium);
    }
    li.ratt {
      border-color: var(--mat-sys-primary);
    }
    .before {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin: 0 0 4px;
      overflow-wrap: anywhere;
    }
    .tag {
      font: var(--mat-sys-label-small);
      padding: 2px 6px;
      border-radius: var(--mat-sys-corner-small);
      background: var(--mat-sys-surface-container-highest);
      color: var(--mat-sys-on-surface-variant);
    }
    mat-radio-group {
      display: flex;
      flex-direction: column;
    }
    mat-radio-button code {
      overflow-wrap: anywhere;
    }
    .why {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      margin: 4px 0 0;
      font: var(--mat-sys-body-medium);
      mat-icon {
        color: var(--mat-sys-primary);
      }
    }
    .why.wrong {
      color: var(--mat-sys-on-surface-variant);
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
export class LineMigrationLab {
  readonly uppgift = input.required<Migreringsuppgift>();
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly val = signal<readonly (string | null)[]>([]);
  protected readonly kod = computed(() => byggKod(this.uppgift(), this.val()));
  protected readonly ratt = computed(() => antalRatt(this.uppgift(), this.val()));
  protected readonly klar = computed(() => this.ratt() === this.uppgift().rader.length);

  constructor() {
    effect(() => {
      const id = this.exerciseId();
      if (id && this.klar()) this.progress.completeExercise(id);
    });
  }

  protected valt(i: number): string | null {
    return this.val()[i] ?? null;
  }

  protected valj(i: number, id: string): void {
    const n = this.uppgift().rader.length;
    this.val.update((v) => Array.from({ length: n }, (_, j) => (j === i ? id : (v[j] ?? null))));
  }

  protected borjaOm(): void {
    this.val.set([]);
  }
}
