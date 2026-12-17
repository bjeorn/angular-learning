import { afterRenderEffect, Directive, ElementRef, inject, input } from '@angular/core';

/**
 * Spelar en kort pulsanimation varje gång räknaren ökar.
 * Använder afterRenderEffect() eftersom den rör DOM:en: den körs efter att Angular har renderat,
 * till skillnad från effect() som körs före DOM-uppdateringen.
 */
@Directive({ selector: '[appPulse]' })
export class Pulse {
  readonly appPulse = input.required<number>();

  constructor() {
    const element = inject<ElementRef<SVGElement>>(ElementRef).nativeElement;
    afterRenderEffect(() => {
      if (this.appPulse() === 0 || typeof element.animate !== 'function') return;
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      element.animate(
        [
          { opacity: 0.55, transform: 'scale(1)' },
          { opacity: 0, transform: reduceMotion ? 'scale(1)' : 'scale(1.25)' },
        ],
        { duration: reduceMotion ? 300 : 700, easing: 'ease-out' },
      );
    });
  }
}
