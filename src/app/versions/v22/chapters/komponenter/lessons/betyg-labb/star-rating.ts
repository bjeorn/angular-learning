import { booleanAttribute, Component, input, model } from '@angular/core';

/**
 * Ett betyg med 1-5 stjärnor. `value` är en `model()`: komponenten kan skriva till den, och med
 * `[(value)]` följer det nya värdet med tillbaka till föräldern.
 */
@Component({
  selector: 'app-star-rating',
  host: {
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
    '[class.readonly]': 'readonly()',
  },
  template: `
    @for (star of stars; track star) {
      <button
        type="button"
        role="radio"
        [attr.aria-checked]="star === value()"
        [attr.aria-label]="star + ' av 5'"
        [disabled]="readonly()"
        (click)="value.set(star)"
      >
        <span aria-hidden="true">{{ star <= value() ? '★' : '☆' }}</span>
      </button>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
    }
    button {
      display: flex;
      padding: 2px 4px;
      font-size: 1.6em;
      line-height: 1;
      border: 0;
      background: none;
      color: var(--mat-sys-tertiary);
      cursor: pointer;
      border-radius: 50%;
    }
    button:disabled {
      cursor: default;
      color: var(--mat-sys-on-surface-variant);
    }
  `,
})
export class StarRating {
  readonly value = model(0);
  readonly label = input('Betyg');
  readonly readonly = input(false, { transform: booleanAttribute });

  protected readonly stars = [1, 2, 3, 4, 5] as const;
}
