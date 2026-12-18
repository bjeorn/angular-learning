import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ProgressService } from '../../../../../../core/progress/progress';
import { DeferLabState } from './defer-lab-state';
import { DeferredCard } from './deferred-card';

/**
 * Laboration med fyra riktiga `@defer`-block och olika utlösare. Övningen är klar när alla fyra
 * har laddats. `DeferredCard` används bara inuti `@defer` och hamnar därför i en egen fil.
 */
@Component({
  selector: 'app-defer-lab',
  imports: [MatButtonModule, MatIconModule, MatSlideToggleModule, DeferredCard],
  providers: [DeferLabState],
  template: `
    <div class="blocks">
      <section>
        <h4><code>&#64;defer (on interaction)</code></h4>
        @defer (on interaction) {
          <app-deferred-card trigger="interaction" />
        } @placeholder {
          <button matButton="outlined" type="button" class="placeholder">
            Klicka för att ladda
          </button>
        }
      </section>

      <section>
        <h4><code>&#64;defer (on hover)</code></h4>
        @defer (on hover) {
          <app-deferred-card trigger="hover" />
        } @placeholder {
          <div class="placeholder" tabindex="0">Håll muspekaren här eller tabba hit</div>
        }
      </section>

      <section>
        <h4><code>&#64;defer (on viewport)</code></h4>
        <div
          class="scroller"
          tabindex="0"
          role="region"
          aria-label="Scrolla ned för att ladda blocket"
        >
          <p>Scrolla ned i rutan.</p>
          <div class="spacer" aria-hidden="true">↓</div>
          @defer (on viewport) {
            <app-deferred-card trigger="viewport" />
          } @placeholder {
            <div class="placeholder">Nu syns jag</div>
          }
        </div>
      </section>

      <section>
        <h4><code>&#64;defer (when unlocked())</code></h4>
        <mat-slide-toggle [checked]="unlocked()" (change)="unlocked.set($event.checked)">
          unlocked
        </mat-slide-toggle>
        @defer (when unlocked()) {
          <app-deferred-card trigger="when" />
        } @placeholder {
          <div class="placeholder">Väntar på att villkoret blir sant</div>
        }
      </section>
    </div>

    <h4 class="log-title">Logg</h4>
    <ul class="log" aria-live="polite">
      @for (entry of log(); track entry.trigger) {
        <li>
          Blocket med <code>{{ entry.trigger }}</code> laddades efter {{ entry.seconds }} s.
        </li>
      } @empty {
        <li>Inget block har laddats än.</li>
      }
    </ul>

    @if (allLoaded()) {
      <p class="goal" role="status">
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span>
          Alla fyra blocken är laddade. Stäng av <code>unlocked</code> igen: blocket står kvar,
          <code>when</code> är en engångsutlösare.
        </span>
      </p>
    }
  `,
  styles: `
    .blocks {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
    }
    section {
      display: grid;
      gap: 8px;
      align-content: start;
    }
    h4 {
      margin: 0;
    }
    .log-title {
      margin-top: 24px;
    }
    .placeholder {
      display: flex;
      align-items: center;
      min-height: 48px;
      padding: 0 12px;
      border-radius: 12px;
      border: 1px dashed var(--mat-sys-outline);
    }
    button.placeholder {
      justify-content: center;
    }
    .scroller {
      height: 120px;
      overflow: auto;
      padding: 8px;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 12px;
      p {
        margin: 0;
      }
    }
    .spacer {
      height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2em;
      opacity: 0.4;
    }
    .log {
      padding-left: 20px;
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
export class DeferLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  private readonly state = inject(DeferLabState);
  private readonly progress = inject(ProgressService);

  protected readonly unlocked = signal(false);
  protected readonly log = computed(() =>
    [...this.state.loaded()].map(([trigger, seconds]) => ({ trigger, seconds })),
  );
  protected readonly allLoaded = this.state.allLoaded;

  constructor() {
    this.state.onAllLoaded = () => {
      const id = this.exerciseId();
      if (id) this.progress.completeExercise(id);
    };
  }
}
