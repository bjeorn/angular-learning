import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { GraphGoal, SignalGraph } from './signal-graph';

describe('SignalGraph', () => {
  async function setup(
    options: { exerciseId?: string; goal?: GraphGoal; showEffect?: boolean } = {},
  ) {
    const fixture = TestBed.createComponent(SignalGraph);
    if (options.exerciseId) fixture.componentRef.setInput('exerciseId', options.exerciseId);
    if (options.goal) fixture.componentRef.setInput('goal', options.goal);
    if (options.showEffect !== undefined)
      fixture.componentRef.setInput('showEffect', options.showEffect);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const click = async (label: string) => {
      const button = Array.from(el.querySelectorAll('button')).find(
        (b) => b.getAttribute('aria-label') === label || b.textContent?.trim() === label,
      );
      if (!button) throw new Error(`Hittar ingen knapp: ${label}`);
      button.click();
      await fixture.whenStable();
    };
    const toggle = async (index: number) => {
      el.querySelectorAll<HTMLButtonElement>('mat-slide-toggle button')[index].click();
      await fixture.whenStable();
    };
    const log = () =>
      Array.from(el.querySelectorAll('.log li')).map((li) => li.textContent!.trim());
    const nodeText = (label: string) =>
      Array.from(el.querySelectorAll('g.node')).find(
        (g) => g.querySelector('.label')?.textContent === label,
      )?.textContent;
    return { el, click, toggle, log, nodeText };
  }

  it('räknar om hela kedjan när priset ändras och mallen läser', async () => {
    const { click, log, nodeText } = await setup();
    await click('Höj priset');
    expect(log().slice(0, 4)).toEqual([
      'total räknades om → 269 (läste subtotal = 220, freeShipping = false)',
      'freeShipping räknades om → false',
      'subtotal räknades om → 220',
      'Mallen läser total()',
    ]);
    expect(nodeText('mallen')).toContain('visar 269 kr');
  });

  it('räknar om total en gång med aktuella värden när frakten blir fri (glitch-fritt)', async () => {
    const { click, log, nodeText } = await setup();
    await click('Öka antal');
    const totals = log().filter((l) => l.startsWith('total räknades om'));
    expect(totals[0]).toBe('total räknades om → 300 (läste subtotal = 300, freeShipping = true)');
    expect(totals).toHaveLength(2); // första läsningen + den här
    expect(nodeText('freeShipping')).toContain('ja, ingen frakt');
  });

  it('notifierar ingen när samma värde sätts', async () => {
    const { click, log } = await setup();
    await click('Sätt samma värde');
    expect(log()[0]).toBe('Inget ändrades, så ingen läser om något');
    expect(log().some((l) => l.includes('samma värde, ingen notifieras'))).toBe(true);
    expect(log().filter((l) => l.includes('räknades om'))).toHaveLength(3); // bara första läsningen
  });

  it('är lat: inget räknas om när ingen läser', async () => {
    const { click, toggle, log, nodeText } = await setup();
    await toggle(0);
    await click('Höj priset');
    expect(log()[0]).toContain('computed är lat');
    expect(nodeText('total')).toContain('inaktuell');

    await click('Läs total() nu');
    expect(log()[0]).toContain('total räknades om → 269');
    expect(nodeText('total')).not.toContain('inaktuell');
  });

  it('återanvänder cachade värden när subtotal blir samma', async () => {
    const { click, log } = await setup();
    await click('Halvera pris, dubbla antal');
    expect(log().slice(0, 3)).toEqual([
      'total: beroendena fick samma värde, cachat värde används',
      'freeShipping: beroendena fick samma värde, cachat värde används',
      'subtotal räknades om → 200',
    ]);
  });

  it('kör effecten efter en ändring', async () => {
    const { click, toggle, log } = await setup();
    await toggle(1);
    expect(log()[0]).toBe('effect() kördes: total = 249');
    await click('Slå på rabatt');
    expect(log()[0]).toBe('effect() kördes: total = 229');
  });

  it('visar att effecten hoppar över körningen när total blir samma', async () => {
    const { click, toggle, log, nodeText } = await setup();
    await toggle(0); // mallen av
    await toggle(1); // effecten på
    await click('Halvera pris, dubbla antal');
    expect(log().slice(0, 2)).toEqual([
      'effect() kördes inte: total fick samma värde',
      'total: beroendena fick samma värde, cachat värde används',
    ]);
    expect(log()).toContain('subtotal räknades om → 200');
    expect(nodeText('total')).not.toContain('inaktuell');

    await click('Slå på rabatt');
    expect(log()[0]).toBe('effect() kördes: total = 229');
  });

  it('kan dölja effect()-noden och dess reglage', async () => {
    const { el, nodeText } = await setup({ showEffect: false });
    expect(nodeText('effect()')).toBeUndefined();
    expect(el.querySelectorAll('mat-slide-toggle')).toHaveLength(1);
  });

  it('markerar övningen klar när bara total räknas om', async () => {
    const id = 'signals/signal-och-computed/bara-total';
    const { el, click } = await setup({ exerciseId: id, goal: 'total-only' });
    const progress = TestBed.inject(ProgressService);

    await click('Höj priset');
    expect(progress.completedExercises().has(id)).toBe(false);

    await click('Slå på rabatt');
    expect(progress.completedExercises().has(id)).toBe(true);
    expect(el.querySelector('.goal')?.textContent).toContain('Snyggt!');
  });

  it('markerar effect-övningen klar när effecten hoppar över en körning', async () => {
    const id = 'signals/effect/hoppa-over';
    const { el, click, toggle } = await setup({ exerciseId: id, goal: 'skip-effect' });
    const progress = TestBed.inject(ProgressService);

    await toggle(1);
    await click('Slå på rabatt');
    expect(progress.completedExercises().has(id)).toBe(false);

    await click('Halvera pris, dubbla antal');
    expect(progress.completedExercises().has(id)).toBe(true);
    expect(el.querySelector('.goal')?.textContent).toContain('körs inte effectens funktion');
  });
});
