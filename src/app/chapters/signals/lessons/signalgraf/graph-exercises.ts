import { Component, input } from '@angular/core';
import { SignalGraph } from './signal-graph';

/*
 * Lektionssidan skickar bara `exerciseId` till en övningskomponent. De här små omslagen väljer
 * vilket mål grafen ska kontrollera och om effect()-noden ska synas.
 */

/** Lektionen om signal() och computed(): få total att räknas om utan subtotal. Ingen effect. */
@Component({
  selector: 'app-total-only-exercise',
  imports: [SignalGraph],
  template: `<app-signal-graph
    [exerciseId]="exerciseId()"
    goal="total-only"
    [showEffect]="false"
  />`,
})
export class TotalOnlyExercise {
  readonly exerciseId = input<string>();
}

/** Lektionen om effect(): få effecten att bli notifierad men hoppa över sin körning. */
@Component({
  selector: 'app-skip-effect-exercise',
  imports: [SignalGraph],
  template: `<app-signal-graph [exerciseId]="exerciseId()" goal="skip-effect" />`,
})
export class SkipEffectExercise {
  readonly exerciseId = input<string>();
}
