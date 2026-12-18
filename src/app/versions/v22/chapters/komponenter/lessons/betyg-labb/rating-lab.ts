import { Component, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';
import { StarRating } from './star-rating';

/**
 * Laboration: samma `model()` bunden på tre sätt. Övningen är klar när barnet med envägsbindning
 * visar ett annat värde än förälderns signal.
 */
@Component({
  selector: 'app-rating-lab',
  imports: [MatButtonModule, MatIconModule, StarRating],
  template: `
    <div class="parent">
      <p>
        Förälderns signal: <code>rating() = {{ rating() }}</code>
      </p>
      <div class="actions">
        @for (n of [1, 3, 5]; track n) {
          <button matButton="tonal" type="button" (click)="rating.set(n)">
            rating.set({{ n }})
          </button>
        }
      </div>
    </div>

    <div class="cards">
      <section>
        <h4><code>[(value)]="rating"</code></h4>
        <app-star-rating [(value)]="rating" label="Tvåvägsbindning" #twoWay />
        <p>Barnets <code>value()</code>: {{ twoWay.value() }}</p>
      </section>

      <section>
        <h4><code>[value]="rating()"</code></h4>
        <app-star-rating
          [value]="rating()"
          (valueChange)="oneWayChanged($event)"
          label="Envägsbindning"
          #oneWay
        />
        <p [class.differs]="oneWay.value() !== rating()">
          Barnets <code>value()</code>: {{ oneWay.value() }}
        </p>
      </section>

      <section>
        <h4><code>[value]="rating()" readonly</code></h4>
        <app-star-rating [value]="rating()" readonly label="Skrivskyddad" #readOnly />
        <p>Barnets <code>value()</code>: {{ readOnly.value() }}</p>
      </section>
    </div>

    @if (diverged()) {
      <p class="goal" role="status">
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Barnet skrev till sin egen <code>model()</code>, men utan <code>[( )]</code> når värdet
          aldrig föräldern. Klicka på en <code>rating.set</code>-knapp: då skriver föräldern över
          barnets värde igen.
        </span>
      </p>
    }
  `,
  styles: `
    .parent {
      padding: 12px 16px;
      border-radius: 12px;
      background: var(--mat-sys-surface-container);
      p {
        margin: 0 0 8px;
      }
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-top: 16px;
    }
    section {
      padding: 12px;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 12px;
    }
    h4 {
      margin: 0 0 8px;
    }
    .differs {
      color: var(--mat-sys-error);
      font-weight: 600;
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
export class RatingLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly progress = inject(ProgressService);

  protected readonly rating = signal(3);
  protected readonly diverged = signal(false);

  /** Barnet med envägsbindning skrev ett nytt värde. Föräldern lyssnar men sparar det inte. */
  protected oneWayChanged(value: number): void {
    if (value === this.rating()) return;
    this.diverged.set(true);
    const id = this.exerciseId();
    if (id) this.progress.completeExercise(id);
  }
}
