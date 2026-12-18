import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  input,
  model,
  viewChildren,
} from '@angular/core';

/**
 * Ett betyg med 1-5 stjärnor. `value` är en `model()`: komponenten kan skriva till den, och med
 * `[(value)]` följer det nya värdet med tillbaka till föräldern.
 *
 * Följer radio-mönstret: gruppen är ett enda tabbstopp (den valda stjärnan, annars den första),
 * och piltangenterna byter värde. Med `readonly` går stjärnorna fortfarande att fokusera, men
 * värdet ändras inte.
 */
@Component({
  selector: 'app-star-rating',
  host: {
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
    '[attr.aria-readonly]': 'readonly() || null',
    '[class.readonly]': 'readonly()',
    '(keydown)': 'onKeydown($event)',
  },
  template: `
    @for (star of stars; track star) {
      <button
        #starButton
        type="button"
        role="radio"
        [attr.aria-checked]="star === value()"
        [attr.aria-label]="star + ' av 5'"
        [tabIndex]="star === focusStar() ? 0 : -1"
        (click)="select(star)"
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
    :host(.readonly) button {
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
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('starButton');

  /** Stjärnan som är gruppens tabbstopp: den valda, eller den första om ingen är vald. */
  protected readonly focusStar = computed(() => {
    const v = this.value();
    return v >= 1 && v <= this.stars.length ? v : 1;
  });

  protected select(star: number): void {
    if (!this.readonly()) this.value.set(star);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const max = this.stars.length;
    const current = this.focusStar();
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        next = current === max ? 1 : current + 1;
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        next = current === 1 ? max : current - 1;
        break;
      case 'Home':
        next = 1;
        break;
      case 'End':
        next = max;
        break;
      default:
        return;
    }
    event.preventDefault();
    if (this.readonly()) return;
    this.value.set(next);
    this.buttons()[next - 1]?.nativeElement.focus();
  }
}
