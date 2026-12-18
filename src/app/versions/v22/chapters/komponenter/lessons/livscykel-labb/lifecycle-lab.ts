import {
  afterNextRender,
  AfterContentInit,
  AfterViewInit,
  Component,
  computed,
  inject,
  Injectable,
  input,
  OnChanges,
  OnDestroy,
  OnInit,
  signal,
  SimpleChanges,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProgressService } from '../../../../../../core/progress/progress';

export interface HookEntry {
  readonly hook: string;
  readonly detail?: string;
}

/** Loggen som barnets livscykelmetoder skriver till. */
@Injectable()
export class HookLog {
  readonly entries = signal<readonly HookEntry[]>([]);
  /** Anropas efter varje ny post. */
  onAdd?: () => void;

  add(hook: string, detail?: string): void {
    this.entries.update((list) => [...list, { hook, detail }]);
    this.onAdd?.();
  }

  clear(): void {
    this.entries.set([]);
  }
}

/**
 * Ett barn som loggar sina livscykelsteg. Metoderna som körs vid varje kontroll (ngDoCheck,
 * ngAfterContentChecked, ngAfterViewChecked) loggas inte: en skrivning till loggen därifrån
 * skulle starta en ny kontroll, som skriver igen, och så vidare.
 */
@Component({
  selector: 'app-hook-probe',
  template: `<p class="probe">
    Barnet visar <strong>{{ title() }}</strong>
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
export class HookProbe implements OnChanges, OnInit, AfterContentInit, AfterViewInit, OnDestroy {
  readonly title = input.required<string>();
  private readonly log = inject(HookLog);

  constructor() {
    this.log.add('constructor', 'inputs är inte satta än');
    afterNextRender(() => this.log.add('afterNextRender', 'DOM:en är klar'));
  }

  ngOnChanges(changes: SimpleChanges<HookProbe>): void {
    const change = changes.title;
    if (!change) return;
    this.log.add(
      'ngOnChanges',
      change.firstChange
        ? `första värdet: ${change.currentValue}`
        : `${change.previousValue} → ${change.currentValue}`,
    );
  }

  ngOnInit(): void {
    this.log.add('ngOnInit', `title() = ${this.title()}`);
  }

  ngAfterContentInit(): void {
    this.log.add('ngAfterContentInit');
  }

  ngAfterViewInit(): void {
    this.log.add('ngAfterViewInit');
  }

  ngOnDestroy(): void {
    this.log.add('ngOnDestroy');
  }
}

const TITLES = ['Äpple', 'Banan', 'Citron', 'Druva'];

/**
 * Laboration: visa, ändra och ta bort ett barn och se i vilken ordning livscykelmetoderna körs.
 * Övningen är klar när loggen har visat en senare ngOnChanges och en ngOnDestroy.
 */
@Component({
  selector: 'app-lifecycle-lab',
  imports: [MatButtonModule, MatIconModule, HookProbe],
  providers: [HookLog],
  template: `
    <div class="actions">
      <button matButton="tonal" type="button" (click)="visible.set(!visible())">
        {{ visible() ? 'Ta bort barnet' : 'Visa barnet' }}
      </button>
      <button matButton="tonal" type="button" [disabled]="!visible()" (click)="nextTitle()">
        Ändra input
      </button>
      <button matButton type="button" (click)="log.clear()">Rensa loggen</button>
    </div>

    <div class="stage">
      @if (visible()) {
        <app-hook-probe [title]="title()" />
      } @else {
        <p class="empty">Inget barn just nu.</p>
      }
    </div>

    <ol class="log" aria-live="polite">
      @for (entry of log.entries(); track $index) {
        <li>
          <code>{{ entry.hook }}</code>
          @if (entry.detail) {
            <span class="detail">{{ entry.detail }}</span>
          }
        </li>
      }
    </ol>

    @if (goalReached()) {
      <p class="goal" role="status">
        <mat-icon aria-hidden="true">check_circle</mat-icon>
        <span> Du har sett hela livet: skapande, en ändring av en input och borttagning. </span>
      </p>
    }
  `,
  styles: `
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .stage {
      margin: 12px 0;
      min-height: 40px;
    }
    .empty {
      margin: 0;
      opacity: 0.7;
    }
    .log {
      padding-left: 28px;
      li {
        margin: 2px 0;
      }
    }
    .detail {
      margin-left: 8px;
      opacity: 0.8;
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
export class LifecycleLab {
  /** Sätts av lektionssidan när laborationen används som övning. */
  readonly exerciseId = input<string>();

  protected readonly log = inject(HookLog);
  private readonly progress = inject(ProgressService);

  protected readonly visible = signal(false);
  private readonly titleIndex = signal(0);
  protected readonly title = computed(() => TITLES[this.titleIndex() % TITLES.length]);

  protected readonly goalReached = computed(() => {
    const entries = this.log.entries();
    const changed = entries.some((e) => e.hook === 'ngOnChanges' && e.detail?.includes('→'));
    return changed && entries.some((e) => e.hook === 'ngOnDestroy');
  });

  constructor() {
    // Loggen skrivs från barnet, så målet kontrolleras när en post läggs till.
    this.log.onAdd = () => {
      const id = this.exerciseId();
      if (id && this.goalReached()) this.progress.completeExercise(id);
    };
  }

  protected nextTitle(): void {
    this.titleIndex.update((i) => i + 1);
  }
}
