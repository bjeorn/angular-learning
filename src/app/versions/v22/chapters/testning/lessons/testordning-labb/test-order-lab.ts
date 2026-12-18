import { Component, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';

export interface Rad {
  readonly id: string;
  readonly kod: string;
}

export const RADER: Record<string, Rad> = {
  konfig: {
    id: 'konfig',
    kod: 'TestBed.configureTestingModule({ providers: [{ provide: Kundkorg, useValue: korg }] });',
  },
  skapa: { id: 'skapa', kod: 'const fixture = TestBed.createComponent(Rabatt);' },
  input: { id: 'input', kod: "fixture.componentRef.setInput('kod', 'JUL10');" },
  stabil1: { id: 'stabil1', kod: 'await fixture.whenStable();' },
  hamta: { id: 'hamta', kod: "const antal = fixture.nativeElement.querySelector('input')!;" },
  skriv: { id: 'skriv', kod: "antal.value = '3'; antal.dispatchEvent(new Event('input'));" },
  stabil2: { id: 'stabil2', kod: 'await fixture.whenStable();' },
  kontroll: {
    id: 'kontroll',
    kod: "expect(fixture.nativeElement.querySelector('.pris').textContent).toContain('270 kr');",
  },
};

export const START: readonly string[] = [
  'skapa',
  'kontroll',
  'skriv',
  'konfig',
  'stabil1',
  'hamta',
  'input',
  'stabil2',
];

/** Kontrollerar ordningen och returnerar det första felet, eller null om den fungerar. */
export function kontrollera(ordning: readonly string[]): string | null {
  const pos = (id: string) => ordning.indexOf(id);
  const stabil = [pos('stabil1'), pos('stabil2')].sort((a, b) => a - b);

  if (pos('konfig') > pos('skapa')) {
    return 'TestBed konfigureras efter createComponent(). Då är det för sent, och testet kastar ett fel.';
  }
  const fore = ordning.slice(0, pos('skapa')).filter((id) => id !== 'konfig');
  if (fore.length) {
    return 'Någon rad använder fixture innan den har skapats.';
  }
  if (pos('input') > stabil[0]) {
    return 'Komponenten renderas utan sin obligatoriska input. Sätt den före första whenStable().';
  }
  if (pos('hamta') < stabil[0]) {
    return 'Fältet hämtas innan mallen har renderats, så querySelector() hittar inget.';
  }
  if (pos('skriv') < pos('hamta')) {
    return 'Händelsen skickas till fältet innan det har hämtats.';
  }
  if (!stabil.some((s) => s > pos('skriv') && s < pos('kontroll'))) {
    return 'Ingen whenStable() mellan händelsen och kontrollen. DOM:en visar fortfarande det gamla priset.';
  }
  return null;
}

/**
 * Laboration: ett komponenttest med raderna i fel ordning. Användaren flyttar raderna och
 * kontrollerar. Övningen är klar när ordningen fungerar.
 */
@Component({
  selector: 'app-test-order-lab',
  imports: [MatButtonModule, MatIconModule],
  template: `
    <p class="lead">
      <code>it('räknar rabatt på antalet', async () => {{ '{' }} … {{ '}' }})</code>
    </p>
    <ol class="rows">
      @for (id of ordning(); track id; let i = $index, first = $first, last = $last) {
        <li>
          <code>{{ rader[id].kod }}</code>
          <span class="moves">
            <button
              matIconButton
              type="button"
              [disabled]="first"
              [attr.aria-label]="'Flytta rad ' + (i + 1) + ' upp'"
              (click)="flytta(i, -1)"
            >
              <mat-icon>arrow_upward</mat-icon>
            </button>
            <button
              matIconButton
              type="button"
              [disabled]="last"
              [attr.aria-label]="'Flytta rad ' + (i + 1) + ' ned'"
              (click)="flytta(i, 1)"
            >
              <mat-icon>arrow_downward</mat-icon>
            </button>
          </span>
        </li>
      }
    </ol>

    <button matButton="filled" type="button" (click)="provkor()">Kör testet</button>

    @if (resultat(); as r) {
      <p class="result" [class.ok]="r.ok" role="status">
        <mat-icon aria-hidden="true">{{ r.ok ? 'check_circle' : 'error' }}</mat-icon>
        <span>{{ r.text }}</span>
      </p>
    }
  `,
  styles: `
    .lead {
      margin: 0 0 8px;
    }
    .rows {
      margin: 0 0 12px;
      padding-left: 28px;
      display: grid;
      gap: 4px;
    }
    li {
      padding: 2px 4px 2px 8px;
      border-radius: 8px;
      background: var(--mat-sys-surface-container);
    }
    li > code {
      display: inline-block;
      padding: 10px 0;
      white-space: pre-wrap;
      word-break: break-word;
      max-width: calc(100% - 96px);
      background: none;
    }
    .moves {
      float: right;
      display: flex;
    }
    .result {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      color: var(--mat-sys-error);
    }
    .result.ok {
      color: var(--mat-sys-on-surface);
      mat-icon {
        color: var(--mat-sys-primary);
      }
    }
  `,
})
export class TestOrderLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly rader = RADER;
  protected readonly ordning = signal<readonly string[]>(START);
  protected readonly resultat = signal<{ ok: boolean; text: string } | null>(null);

  protected flytta(index: number, steg: -1 | 1): void {
    this.ordning.update((o) => {
      const ny = [...o];
      [ny[index], ny[index + steg]] = [ny[index + steg], ny[index]];
      return ny;
    });
    this.resultat.set(null);
  }

  protected provkor(): void {
    const fel = kontrollera(this.ordning());
    if (fel) {
      this.resultat.set({ ok: false, text: `Testet går inte igenom. ${fel}` });
      return;
    }
    this.resultat.set({
      ok: true,
      text:
        'Testet går igenom: konfigurera, skapa, sätt inputs, rendera, agera, vänta på ' +
        'renderingen och kontrollera.',
    });
    const id = this.exerciseId();
    if (id) this.progress.completeExercise(id);
  }
}
