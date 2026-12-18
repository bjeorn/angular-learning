import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  contentChild,
  inject,
  Injectable,
  input,
  OnDestroy,
  OnInit,
  signal,
  TemplateRef,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

/** Loggen som laborationens barnkomponenter skriver till. */
@Injectable()
export class ProjectionLog {
  readonly entries = signal<readonly string[]>([]);

  add(entry: string): void {
    this.entries.update((list) => [...list, entry]);
  }

  clear(): void {
    this.entries.set([]);
  }
}

/** Ett barn som skriver till loggen när det skapas och förstörs. */
@Component({
  selector: 'app-probe',
  template: `<p class="probe">
    Jag är <strong>{{ name() }}</strong>.
  </p>`,
  styles: `
    .probe {
      margin: 0;
      padding: 8px 12px;
      border-radius: 8px;
      background: var(--mat-sys-secondary-container);
      color: var(--mat-sys-on-secondary-container);
    }
  `,
})
export class Probe implements OnInit, OnDestroy {
  readonly name = input.required<string>();
  private readonly log = inject(ProjectionLog);

  ngOnInit(): void {
    this.log.add(`${this.name()} skapades`);
  }

  ngOnDestroy(): void {
    this.log.add(`${this.name()} förstördes`);
  }
}

/** Fällbar panel som projicerar innehållet med <ng-content> inuti ett @if. */
@Component({
  selector: 'app-content-expander',
  imports: [MatButtonModule],
  template: `
    <button
      matButton="outlined"
      type="button"
      [attr.aria-expanded]="open()"
      (click)="open.set(!open())"
    >
      {{ open() ? 'Stäng' : 'Öppna' }} {{ label() }}
    </button>
    @if (open()) {
      <div class="body"><ng-content /></div>
    }
  `,
  styles: `
    .body {
      margin-top: 8px;
    }
  `,
})
export class ContentExpander {
  /** Panelens namn, som gör knappens tillgängliga namn unikt. */
  readonly label = input.required<string>();
  protected readonly open = signal(false);
}

/** Fällbar panel som tar emot en <ng-template> och renderar den först när den öppnas. */
@Component({
  selector: 'app-template-expander',
  imports: [MatButtonModule, NgTemplateOutlet],
  template: `
    <button
      matButton="outlined"
      type="button"
      [attr.aria-expanded]="open()"
      (click)="open.set(!open())"
    >
      {{ open() ? 'Stäng' : 'Öppna' }} {{ label() }}
    </button>
    @if (open()) {
      <div class="body"><ng-container [ngTemplateOutlet]="body()" /></div>
    }
  `,
  styles: `
    .body {
      margin-top: 8px;
    }
  `,
})
export class TemplateExpander {
  /** Panelens namn, som gör knappens tillgängliga namn unikt. */
  readonly label = input.required<string>();
  protected readonly body = contentChild.required(TemplateRef);
  protected readonly open = signal(false);
}

/**
 * Visualisering: två fällbara paneler med varsitt barn. Den ena projicerar barnet med
 * `<ng-content>`, den andra tar emot det som en `<ng-template>`. Loggen visar när barnen skapas
 * och förstörs.
 */
@Component({
  selector: 'app-projection-lab',
  imports: [MatButtonModule, ContentExpander, TemplateExpander, Probe],
  providers: [ProjectionLog],
  template: `
    <div class="panels">
      <section>
        <h4><code>&lt;ng-content /&gt;</code> i ett <code>&#64;if</code></h4>
        <app-content-expander label="panel A">
          <app-probe name="Barn A" />
        </app-content-expander>
      </section>
      <section>
        <h4><code>&lt;ng-template&gt;</code> och <code>ngTemplateOutlet</code></h4>
        <app-template-expander label="panel B">
          <ng-template>
            <app-probe name="Barn B" />
          </ng-template>
        </app-template-expander>
      </section>
    </div>

    <div class="log-head">
      <h4>Logg</h4>
      <button matButton type="button" (click)="log.clear()">Rensa</button>
    </div>
    <ol class="log" aria-live="polite">
      @for (entry of log.entries(); track $index) {
        <li>{{ entry }}</li>
      } @empty {
        <li class="empty">Tom</li>
      }
    </ol>
  `,
  styles: `
    .panels {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
    }
    section {
      padding: 12px;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 12px;
    }
    h4 {
      margin: 0 0 8px;
    }
    .log-head {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 16px;
      h4 {
        margin: 0;
      }
    }
    .log {
      padding-left: 24px;
    }
    .empty {
      list-style: none;
      margin-left: -24px;
      opacity: 0.7;
    }
  `,
})
export class ProjectionLab {
  protected readonly log = inject(ProjectionLog);
}
