import { computed, Injectable, signal } from '@angular/core';

/** Triggerna som laborationen visar, i den ordning blocken står. */
export const DEFER_TRIGGERS = ['interaction', 'hover', 'viewport', 'when'] as const;
export type DeferTrigger = (typeof DEFER_TRIGGERS)[number];

/** Vilka `@defer`-block som har laddats och när, räknat från att laborationen visades. */
@Injectable()
export class DeferLabState {
  private readonly start = performance.now();
  readonly loaded = signal<ReadonlyMap<DeferTrigger, number>>(new Map());
  readonly allLoaded = computed(() => DEFER_TRIGGERS.every((t) => this.loaded().has(t)));
  /** Anropas en gång när det sista blocket har laddats. */
  onAllLoaded?: () => void;

  markLoaded(trigger: DeferTrigger): void {
    if (this.loaded().has(trigger)) return;
    const seconds = Math.round((performance.now() - this.start) / 100) / 10;
    this.loaded.update((map) => new Map(map).set(trigger, seconds));
    if (this.allLoaded()) this.onAllLoaded?.();
  }
}
