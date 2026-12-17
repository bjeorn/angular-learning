import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../core/progress/progress';
import { SignalGraph } from './signal-graph';

describe('SignalGraph', () => {
  async function setup(exerciseId?: string) {
    const fixture = TestBed.createComponent(SignalGraph);
    if (exerciseId) fixture.componentRef.setInput('exerciseId', exerciseId);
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
      )!.textContent!;
    return { el, click, toggle, log, nodeText };
  }

  it('räknar om subtotal och total när priset ändras och mallen läser', async () => {
    const { click, log, nodeText } = await setup();
    await click('Höj priset');
    expect(log().slice(0, 3)).toEqual([
      'total räknades om → 220',
      'subtotal räknades om → 220',
      'Mallen läser total()',
    ]);
    expect(nodeText('mallen')).toContain('visar 220 kr');
  });

  it('notifierar ingen när samma värde sätts', async () => {
    const { click, log } = await setup();
    await click('Sätt samma värde');
    expect(log().some((l) => l.includes('samma värde, ingen notifieras'))).toBe(true);
    expect(log().filter((l) => l.includes('räknades om'))).toHaveLength(2); // bara första läsningen
  });

  it('är lat: inget räknas om när ingen läser', async () => {
    const { click, toggle, log, nodeText } = await setup();
    await toggle(0);
    await click('Höj priset');
    expect(log()[0]).toContain('computed är lat');
    expect(nodeText('total')).toContain('inaktuell');

    await click('Läs total() nu');
    expect(log()[0]).toBe('total räknades om → 220');
    expect(nodeText('total')).not.toContain('inaktuell');
  });

  it('återanvänder cachat värde när beroendet blir samma', async () => {
    const { click, log } = await setup();
    await click('Halvera pris, dubbla antal');
    expect(log().slice(0, 2)).toEqual([
      'total: beroendena fick samma värde, cachat värde används',
      'subtotal räknades om → 200',
    ]);
  });

  it('kör effecten efter en ändring', async () => {
    const { click, toggle, log } = await setup();
    await toggle(1);
    expect(log()[0]).toBe('effect() kördes: total = 200');
    await click('Slå på rabatt');
    expect(log()[0]).toBe('effect() kördes: total = 180');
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
    expect(log().slice(0, 2)).toEqual(['effect() kördes: total = 180', 'total räknades om → 180']);
  });

  it('läser inte om mallen när samma värde sätts', async () => {
    const { click, log } = await setup();
    await click('Sätt samma värde');
    expect(log()[0]).toBe('Inget ändrades, så ingen läser om något');
  });

  it('markerar övningen klar när bara total räknas om', async () => {
    const { el, click } = await setup('signals/grunder/bara-total');
    const progress = TestBed.inject(ProgressService);

    await click('Höj priset');
    expect(progress.completedExercises().has('signals/grunder/bara-total')).toBe(false);

    await click('Slå på rabatt');
    expect(progress.completedExercises().has('signals/grunder/bara-total')).toBe(true);
    expect(el.querySelector('.goal')?.textContent).toContain('Snyggt!');
  });
});
