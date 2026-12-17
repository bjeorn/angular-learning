import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  EffectRef,
  inject,
  Injector,
  input,
  OnDestroy,
  signal,
  untracked,
  WritableSignal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ProgressService } from '../../../../../../core/progress/progress';
import { Pulse } from './pulse';

type SourceId = 'price' | 'quantity' | 'discount';
type ComputedId = 'subtotal' | 'freeShipping' | 'total';
type ConsumerId = 'template' | 'effect';
export type NodeId = SourceId | ComputedId | ConsumerId;

interface GraphNode {
  readonly id: NodeId;
  readonly kind: 'signal' | 'computed' | 'consumer';
  readonly label: string;
  readonly x: number;
  readonly y: number;
}

interface LogEntry {
  readonly id: number;
  readonly kind: 'write' | 'skip' | 'recompute' | 'cached' | 'read' | 'effect';
  readonly text: string;
}

/** Samma regler som i lektionens kodexempel (cart.ts). */
export const FREE_SHIPPING_FROM = 300;
export const SHIPPING = 49;

const NODE_WIDTH = 170;
const NODE_HEIGHT = 72;

const NODES: readonly GraphNode[] = [
  { id: 'price', kind: 'signal', label: 'price', x: 95, y: 50 },
  { id: 'quantity', kind: 'signal', label: 'quantity', x: 95, y: 160 },
  { id: 'discount', kind: 'signal', label: 'discount', x: 95, y: 290 },
  { id: 'subtotal', kind: 'computed', label: 'subtotal', x: 315, y: 105 },
  { id: 'freeShipping', kind: 'computed', label: 'freeShipping', x: 535, y: 45 },
  { id: 'total', kind: 'computed', label: 'total', x: 755, y: 185 },
  { id: 'template', kind: 'consumer', label: 'mallen', x: 975, y: 110 },
  { id: 'effect', kind: 'consumer', label: 'effect()', x: 975, y: 280 },
];

/**
 * Kanterna. subtotal når total både direkt och via freeShipping (en "diamant"), vilket visar att
 * total aldrig räknas om med ett nytt subtotal och ett gammalt freeShipping (glitch-freedom).
 */
const EDGES: readonly (readonly [NodeId, NodeId])[] = [
  ['price', 'subtotal'],
  ['quantity', 'subtotal'],
  ['subtotal', 'freeShipping'],
  ['subtotal', 'total'],
  ['freeShipping', 'total'],
  ['discount', 'total'],
  ['total', 'template'],
  ['total', 'effect'],
];

/** Vilka computed-noder som blir inaktuella när en källa ändras. */
const DOWNSTREAM: Readonly<Record<SourceId, readonly ComputedId[]>> = {
  price: ['subtotal', 'freeShipping', 'total'],
  quantity: ['subtotal', 'freeShipping', 'total'],
  discount: ['total'],
};

const EMPTY_PULSES: Readonly<Record<NodeId, number>> = {
  price: 0,
  quantity: 0,
  discount: 0,
  subtotal: 0,
  freeShipping: 0,
  total: 0,
  template: 0,
  effect: 0,
};

/**
 * Övningsmål som grafen kan kontrollera:
 * - `total-only`: få total att räknas om utan att subtotal räknas om
 * - `skip-effect`: få effecten att bli notifierad men hoppa över sin körning
 */
export type GraphGoal = 'total-only' | 'skip-effect';

const COMPUTED_IDS: readonly ComputedId[] = ['subtotal', 'freeShipping', 'total'];

function isComputed(id: NodeId): id is ComputedId {
  return (COMPUTED_IDS as readonly NodeId[]).includes(id);
}

/**
 * Interaktiv visualisering av en signalgraf. Grafen drivs av riktiga Angular-signaler; varje
 * computed rapporterar när den faktiskt räknas om. Markeringen "inaktuell" och mallens läsningar
 * är däremot simulerade: de är en förenklad bild av Angulars push/pull-modell.
 */
@Component({
  selector: 'app-signal-graph',
  imports: [MatButtonModule, MatIconModule, MatSlideToggleModule, Pulse],
  templateUrl: './signal-graph.html',
  styleUrl: './signal-graph.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignalGraph implements OnDestroy {
  /** Sätts när grafen används som övning (av lektionssidan via en övningskomponent). */
  readonly exerciseId = input<string>();
  /** Vilket mål övningen har. Används bara tillsammans med `exerciseId`. */
  readonly goal = input<GraphGoal>('total-only');
  /** Visa effect()-noden och dess reglage. Lektionen om signal()/computed() döljer den. */
  readonly showEffect = input(true);

  private readonly injector = inject(Injector);
  private readonly progress = inject(ProgressService);

  /** Om övningens mål har nåtts. */
  protected readonly goalReached = signal(false);

  protected readonly nodes = computed(() =>
    this.showEffect() ? NODES : NODES.filter((n) => n.id !== 'effect'),
  );
  protected readonly nodeWidth = NODE_WIDTH;
  protected readonly nodeHeight = NODE_HEIGHT;

  // --- Själva signalgrafen -------------------------------------------------

  protected readonly price = signal(100);
  protected readonly quantity = signal(2);
  protected readonly discount = signal(false);

  /**
   * Omräkningar som har hänt men ännu inte visats. Vanlig array: computed får inte skriva signaler.
   * Att computed nedan pushar hit är bara instrumentering för visualiseringen, inget mönster att
   * följa: computed ska vara fri från sidoeffekter.
   */
  private pendingRecomputes: { id: ComputedId; value: number | boolean; detail?: string }[] = [];

  private readonly subtotal = computed(() => {
    const value = this.price() * this.quantity();
    this.pendingRecomputes.push({ id: 'subtotal', value });
    return value;
  });

  private readonly freeShipping = computed(() => {
    const value = this.subtotal() >= FREE_SHIPPING_FROM;
    this.pendingRecomputes.push({ id: 'freeShipping', value });
    return value;
  });

  private readonly total = computed(() => {
    const subtotal = this.subtotal();
    const freeShipping = this.freeShipping();
    const afterDiscount = this.discount() ? subtotal * 0.9 : subtotal;
    const value = afterDiscount + (freeShipping ? 0 : SHIPPING);
    this.pendingRecomputes.push({
      id: 'total',
      value,
      detail: `läste subtotal = ${formatNumber(subtotal)}, freeShipping = ${freeShipping}`,
    });
    return value;
  });

  private effectRef: EffectRef | undefined;

  // --- Tillstånd för visualiseringen ----------------------------------------

  protected readonly templateReads = signal(true);
  protected readonly effectActive = signal(false);

  /** Senast kända värde för varje computed. */
  protected readonly cached = signal<Readonly<Record<ComputedId, number | boolean | null>>>({
    subtotal: null,
    freeShipping: null,
    total: null,
  });
  /** Värdet som "mallen" senast visade. */
  protected readonly shownInTemplate = signal<number | null>(null);
  protected readonly dirty = signal<ReadonlySet<ComputedId>>(new Set());
  protected readonly counts = signal<Readonly<Record<ComputedId | 'effect', number>>>({
    subtotal: 0,
    freeShipping: 0,
    total: 0,
    effect: 0,
  });
  protected readonly pulses = signal<Readonly<Record<NodeId, number>>>(EMPTY_PULSES);
  protected readonly log = signal<readonly LogEntry[]>([]);
  private nextLogId = 0;

  protected readonly edges = computed(() =>
    EDGES.filter(([, to]) => this.showEffect() || to !== 'effect').map(([from, to]) => {
      const a = this.node(from);
      const b = this.node(to);
      const inactive =
        (to === 'template' && !this.templateReads()) || (to === 'effect' && !this.effectActive());
      const stale = isComputed(to) && this.dirty().has(to);
      const x1 = a.x + NODE_WIDTH / 2;
      const x2 = b.x - NODE_WIDTH / 2 - 6;
      const mid = (x1 + x2) / 2;
      return {
        key: `${from}-${to}`,
        d: `M ${x1} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${x2} ${b.y}`,
        inactive,
        stale,
      };
    }),
  );

  constructor() {
    this.readTotal('Mallen läser total() första gången');
  }

  ngOnDestroy(): void {
    this.effectRef?.destroy();
  }

  // --- Åtgärder från knapparna ----------------------------------------------

  protected changePrice(delta: number): void {
    this.write('price', this.price, Math.max(10, this.price() + delta));
    this.afterAction();
  }

  protected changeQuantity(delta: number): void {
    this.write('quantity', this.quantity, Math.max(1, this.quantity() + delta));
    this.afterAction();
  }

  protected toggleDiscount(): void {
    this.write('discount', this.discount, !this.discount());
    this.afterAction();
  }

  protected setSamePrice(): void {
    this.write('price', this.price, this.price());
    this.afterAction();
  }

  /** Två skrivningar som ger samma subtotal: visar att total inte behöver räknas om. */
  protected halvePriceDoubleQuantity(): void {
    this.write('price', this.price, this.price() / 2);
    this.write('quantity', this.quantity, this.quantity() * 2);
    this.afterAction();
  }

  protected readNow(): void {
    this.readTotal('Du läser total() manuellt');
  }

  protected setTemplateReads(on: boolean): void {
    this.templateReads.set(on);
    if (on) this.readTotal('Mallen börjar läsa total()');
  }

  protected setEffectActive(on: boolean): void {
    this.effectActive.set(on);
    if (on) {
      this.addLog('read', 'effect() skapas och schemaläggs, den körs alltid minst en gång');
      this.effectRef = effect(
        () => {
          const total = this.total();
          untracked(() => this.onEffectRun(total));
        },
        { injector: this.injector },
      );
    } else {
      this.effectRef?.destroy();
      this.effectRef = undefined;
      this.addLog('read', 'effect() förstörs och slutar lyssna');
    }
  }

  protected reset(): void {
    this.setEffectActive(false);
    this.price.set(100);
    this.quantity.set(2);
    this.discount.set(false);
    this.templateReads.set(true);
    this.counts.set({ subtotal: 0, freeShipping: 0, total: 0, effect: 0 });
    this.log.set([]);
    this.readTotal('Återställt. Mallen läser total()');
  }

  // --- Hjälpare för mallen --------------------------------------------------

  protected isDirty(id: NodeId): boolean {
    return isComputed(id) && this.dirty().has(id);
  }

  protected isInactive(id: NodeId): boolean {
    return (
      (id === 'template' && !this.templateReads()) || (id === 'effect' && !this.effectActive())
    );
  }

  protected valueText(id: NodeId): string {
    switch (id) {
      case 'price':
        return `${this.price()} kr`;
      case 'quantity':
        return `${this.quantity()} st`;
      case 'discount':
        return this.discount() ? 'på (−10 %)' : 'av';
      case 'subtotal':
      case 'total': {
        const value = this.cached()[id];
        return value === null ? 'ej beräknad' : `${formatNumber(value as number)} kr`;
      }
      case 'freeShipping': {
        const value = this.cached().freeShipping;
        if (value === null) return 'ej beräknad';
        return value ? 'ja, ingen frakt' : `nej, +${SHIPPING} kr`;
      }
      case 'template':
        if (!this.templateReads()) return 'läser inte total';
        return `visar ${formatNumber(this.shownInTemplate() ?? 0)} kr`;
      case 'effect':
        return this.effectActive() ? `${this.counts().effect} körningar` : 'avstängd';
    }
  }

  protected subText(id: NodeId): string {
    switch (id) {
      case 'subtotal':
        return `price × quantity · ${this.counts().subtotal} ggr`;
      case 'freeShipping':
        return `subtotal ≥ ${FREE_SHIPPING_FROM} · ${this.counts().freeShipping} ggr`;
      case 'total':
        return `rabatt, frakt · ${this.counts().total} ggr`;
      case 'template':
        return '{{ total() }}';
      case 'effect':
        return 'loggar total()';
      default:
        return 'signal()';
    }
  }

  // --- Internt ---------------------------------------------------------------

  private node(id: NodeId): GraphNode {
    return NODES.find((n) => n.id === id)!;
  }

  private write<T>(id: SourceId, target: WritableSignal<T>, value: T): void {
    const old = target();
    target.set(value);
    const shown = typeof value === 'boolean' ? String(value) : formatNumber(value as number);
    if (Object.is(old, value)) {
      this.addLog('skip', `${id}.set(${shown}): samma värde, ingen notifieras`);
      this.pulse(id);
      return;
    }
    this.addLog('write', `${id}.set(${shown}): beroende computed markeras som inaktuella`);
    this.pulse(id);
    this.dirty.update((d) => new Set([...d, ...DOWNSTREAM[id]]));
  }

  private afterAction(): void {
    const changed = this.dirty().size > 0;
    if (changed && this.effectActive()) this.watchForSkippedEffect();
    if (!changed) {
      this.addLog('cached', 'Inget ändrades, så ingen läser om något');
    } else if (this.templateReads()) {
      this.readTotal('Mallen läser total()');
    } else if (!this.effectActive()) {
      this.addLog('cached', 'Ingen läser total, så inget räknas om (computed är lat)');
    }
  }

  /**
   * En effect som markerats kontrollerar först om något den läser faktiskt fick ett nytt värde.
   * Blev total oförändrad körs effektens funktion inte alls. Efter nästa rendering (då effects har
   * körts) visar vi det fallet och redovisar omräkningar som skedde under kontrollen.
   */
  private watchForSkippedEffect(): void {
    const runsBefore = this.counts().effect;
    afterNextRender(
      () => {
        if (!this.effectActive() || this.counts().effect !== runsBefore) return;
        this.flushRecomputes(this.dirty());
        this.addLog('effect', 'effect() kördes inte: total fick samma värde');
        this.reachGoal('skip-effect');
      },
      { injector: this.injector },
    );
  }

  private readTotal(reason: string): void {
    const wasDirty = this.dirty();
    this.addLog('read', reason);
    const value = this.total();
    this.flushRecomputes(wasDirty);
    if (this.templateReads()) {
      this.pulse('template');
      this.shownInTemplate.set(value);
    }
  }

  private onEffectRun(total: number): void {
    const wasDirty = this.dirty();
    this.flushRecomputes(wasDirty);
    this.counts.update((c) => ({ ...c, effect: c.effect + 1 }));
    this.pulse('effect');
    this.addLog('effect', `effect() kördes: total = ${formatNumber(total)}`);
  }

  private flushRecomputes(wasDirty: ReadonlySet<ComputedId>): void {
    const done = this.pendingRecomputes;
    this.pendingRecomputes = [];
    for (const { id, value, detail } of done) {
      this.counts.update((c) => ({ ...c, [id]: c[id] + 1 }));
      this.cached.update((c) => ({ ...c, [id]: value }));
      this.pulse(id);
      const shown = typeof value === 'boolean' ? String(value) : formatNumber(value);
      this.addLog('recompute', `${id} räknades om → ${shown}${detail ? ` (${detail})` : ''}`);
    }
    for (const id of wasDirty) {
      if (!done.some((r) => r.id === id)) {
        this.addLog('cached', `${id}: beroendena fick samma värde, cachat värde används`);
      }
    }
    if (wasDirty.size > 0) this.dirty.set(new Set());
    this.checkExerciseGoal(done.map((r) => r.id));
  }

  private checkExerciseGoal(recomputed: readonly ComputedId[]): void {
    if (recomputed.includes('total') && !recomputed.includes('subtotal')) {
      this.reachGoal('total-only');
    }
  }

  private reachGoal(goal: GraphGoal): void {
    const id = this.exerciseId();
    if (!id || this.goal() !== goal || this.goalReached()) return;
    this.goalReached.set(true);
    this.progress.completeExercise(id);
  }

  private pulse(id: NodeId): void {
    this.pulses.update((p) => ({ ...p, [id]: p[id] + 1 }));
  }

  private addLog(kind: LogEntry['kind'], text: string): void {
    const entry: LogEntry = { id: this.nextLogId++, kind, text };
    this.log.update((l) => [entry, ...l].slice(0, 40));
  }
}

function formatNumber(value: number): string {
  return value.toLocaleString('sv-SE', { maximumFractionDigits: 2 });
}
