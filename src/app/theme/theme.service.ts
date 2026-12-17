import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';

/** Valt färgläge. `system` följer operativsystemets inställning. */
export type ThemeMode = 'system' | 'light' | 'dark';

const ORDER: readonly ThemeMode[] = ['system', 'light', 'dark'];

/**
 * Håller reda på ljust/mörkt läge för sessionen.
 *
 * Läget lagras bara i minnet (ingen persistens). En effect speglar
 * signalen till en klass på <html>, som styr `color-scheme` i styles.scss.
 * Materials M3-variabler använder `light-dark()` och byter därför färg
 * automatiskt.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  readonly mode = signal<ThemeMode>('system');

  readonly icon = computed(() => {
    switch (this.mode()) {
      case 'light':
        return 'light_mode';
      case 'dark':
        return 'dark_mode';
      default:
        return 'brightness_auto';
    }
  });

  readonly label = computed(() => {
    switch (this.mode()) {
      case 'light':
        return 'Ljust läge';
      case 'dark':
        return 'Mörkt läge';
      default:
        return 'Följer systemet';
    }
  });

  constructor() {
    effect(() => {
      const root = this.document.documentElement;
      const mode = this.mode();
      root.classList.toggle('theme-light', mode === 'light');
      root.classList.toggle('theme-dark', mode === 'dark');
    });
  }

  /** Växlar system → ljust → mörkt → system. */
  cycle(): void {
    const next = ORDER[(ORDER.indexOf(this.mode()) + 1) % ORDER.length];
    this.mode.set(next);
  }
}
