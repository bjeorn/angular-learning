import { Component, inject, input, resource, signal } from '@angular/core';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCheckbox, MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ProgressService } from '../../../../../../core/progress/progress';

/** Hur länge den låtsade servern tar på sig att hämta listan. */
export const LOAD_MS = 300;

/** Hur länge den låtsade servern tar på sig att spara en ändring. */
export const SAVE_MS = 800;

export interface Uppgift {
  readonly id: number;
  readonly titel: string;
  readonly klar: boolean;
}

export type Strategi = 'vanta' | 'optimistiskt';

interface Handelse {
  readonly id: number;
  readonly text: string;
  readonly tone: 'info' | 'ok' | 'fel';
}

/**
 * Laboration: bocka av uppgifter som sparas på en låtsad server, antingen genom att vänta på
 * svaret eller optimistiskt. Övningen är klar när en optimistisk ändring rullats tillbaka.
 */
@Component({
  selector: 'app-optimistic-lab',
  imports: [MatButtonToggleModule, MatCheckboxModule, MatIconModule, MatSlideToggleModule],
  template: `
    <div class="controls">
      <mat-button-toggle-group
        aria-label="Strategi"
        [value]="strategi()"
        (change)="strategi.set($event.value)"
      >
        <mat-button-toggle value="vanta">Vänta på servern</mat-button-toggle>
        <mat-button-toggle value="optimistiskt">Optimistiskt</mat-button-toggle>
      </mat-button-toggle-group>
      <mat-slide-toggle [checked]="serverFel()" (change)="serverFel.set($event.checked)">
        Servern svarar 500
      </mat-slide-toggle>
    </div>

    <div class="layout">
      <section aria-label="Uppgifter">
        <p class="status">
          <code>status()</code>: <strong>{{ uppgifter.status() }}</strong>
        </p>
        @if (uppgifter.status() === 'loading') {
          <p class="empty">Hämtar uppgifter…</p>
        } @else {
          <ul class="tasks">
            @for (uppgift of uppgifter.value(); track uppgift.id) {
              <li>
                <mat-checkbox
                  [checked]="uppgift.klar"
                  [disabled]="sparar().has(uppgift.id) || uppgifter.isLoading()"
                  (change)="vaxla(uppgift, $event.source)"
                >
                  {{ uppgift.titel }}
                </mat-checkbox>
                @if (sparar().has(uppgift.id)) {
                  <span class="saving">sparar…</span>
                }
              </li>
            }
          </ul>
        }
        @if (fel(); as text) {
          <p class="error" role="alert">{{ text }}</p>
        }
      </section>

      <section aria-label="Händelser">
        <ol class="log">
          @for (h of logg(); track h.id) {
            <li [class]="h.tone">{{ h.text }}</li>
          } @empty {
            <li class="empty">Bocka av en uppgift.</li>
          }
        </ol>
      </section>
    </div>

    @if (goalReached()) {
      <p class="goal" role="status">
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Ändringen syntes direkt och ställdes tillbaka när servern svarade med fel. Det är en
          optimistisk uppdatering: <code>update()</code> sätter status <code>local</code>, och vid
          fel ställer du tillbaka just den uppgiften.
        </span>
      </p>
    }
  `,
  styles: `
    .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 16px;
    }
    .layout {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
      margin-top: 12px;
    }
    section {
      padding: 12px;
      border-radius: 16px;
      background: var(--mat-sys-surface-container);
      min-height: 160px;
    }
    .status {
      margin: 0 0 8px;
    }
    .tasks,
    .log {
      margin: 0;
      padding-left: 0;
      list-style: none;
    }
    .tasks li {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .log {
      padding-left: 20px;
      list-style: decimal;
    }
    .saving,
    .empty {
      color: var(--mat-sys-on-surface-variant);
    }
    .error,
    .log li.fel {
      color: var(--mat-sys-error);
    }
    .log li.ok {
      color: var(--mat-sys-primary);
    }
    .goal {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      mat-icon {
        color: var(--mat-sys-primary);
      }
    }
  `,
})
export class OptimisticLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly strategi = signal<Strategi>('vanta');
  protected readonly serverFel = signal(false);
  protected readonly sparar = signal<ReadonlySet<number>>(new Set());
  protected readonly fel = signal<string | null>(null);
  protected readonly logg = signal<readonly Handelse[]>([]);
  protected readonly goalReached = signal(false);
  private nextId = 1;

  /** Det servern har sparat. */
  private server: Uppgift[] = [
    { id: 1, titel: 'Läs om resource()', klar: true },
    { id: 2, titel: 'Skriv ett test', klar: false },
    { id: 3, titel: 'Granska PR:en', klar: false },
  ];

  protected readonly uppgifter = resource({
    loader: () => this.hamta(),
    defaultValue: [],
  });

  protected async vaxla(uppgift: Uppgift, kryssruta: MatCheckbox): Promise<void> {
    const klar = !uppgift.klar;
    const optimistiskt = this.strategi() === 'optimistiskt';
    // Utan optimism visar kryssrutan bara det som är sparat.
    if (!optimistiskt) kryssruta.checked = uppgift.klar;
    this.fel.set(null);
    this.markeraSparar(uppgift.id, true);
    this.logga(`'${uppgift.titel}' ${klar ? 'klar' : 'inte klar'}, sparar…`, 'info');

    if (optimistiskt) this.satt(uppgift.id, klar);
    try {
      await this.spara(uppgift.id, klar);
      this.logga('Servern: 200 OK', 'ok');
      // Optimistiskt stämmer listan redan. Annars hämtas den om.
      if (!optimistiskt) this.uppgifter.reload();
    } catch {
      this.fel.set(`Kunde inte spara '${uppgift.titel}'. Försök igen.`);
      if (optimistiskt) {
        this.satt(uppgift.id, !klar);
        this.logga('Servern: 500, ändringen rullas tillbaka', 'fel');
        this.rullatTillbaka();
      } else {
        this.logga('Servern: 500, inget att ändra', 'fel');
      }
    } finally {
      this.markeraSparar(uppgift.id, false);
    }
  }

  /** Ändrar bara den här uppgiften, så att andra ändringar som pågår inte skrivs över. */
  private satt(id: number, klar: boolean): void {
    this.uppgifter.update((lista) => lista.map((u) => (u.id === id ? { ...u, klar } : u)));
  }

  private markeraSparar(id: number, pagar: boolean): void {
    this.sparar.update((s) => {
      const ny = new Set(s);
      if (pagar) ny.add(id);
      else ny.delete(id);
      return ny;
    });
  }

  private logga(text: string, tone: Handelse['tone']): void {
    this.logg.update((l) => [...l, { id: this.nextId++, text, tone }]);
  }

  private rullatTillbaka(): void {
    this.goalReached.set(true);
    const id = this.exerciseId();
    if (id) this.progress.completeExercise(id);
  }

  private hamta(): Promise<Uppgift[]> {
    return new Promise((resolve) => setTimeout(() => resolve([...this.server]), LOAD_MS));
  }

  private spara(id: number, klar: boolean): Promise<void> {
    const misslyckas = this.serverFel();
    return new Promise((resolve, reject) =>
      setTimeout(() => {
        if (misslyckas) return reject(new Error('500'));
        this.server = this.server.map((u) => (u.id === id ? { ...u, klar } : u));
        resolve();
      }, SAVE_MS),
    );
  }
}
