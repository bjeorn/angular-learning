import { DeferBlockBehavior, DeferBlockState } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { DeferLab } from './defer-lab';

const EXERCISE = 'v22/templates/defer/fyra-triggers';

describe('DeferLab', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });
  });

  it('visar platshållarna tills blocken triggas och blir klar när alla fyra laddats', async () => {
    const fixture = TestBed.createComponent(DeferLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);

    expect(el.querySelectorAll('app-deferred-card').length).toBe(0);
    expect(el.textContent).toContain('Klicka för att ladda');
    expect(el.textContent).toContain('Inget block har laddats än');

    const blocks = await fixture.getDeferBlocks();
    expect(blocks.length).toBe(4);

    for (const [i, block] of blocks.entries()) {
      await block.render(DeferBlockState.Complete);
      await fixture.whenStable();
      expect(el.querySelectorAll('app-deferred-card').length).toBe(i + 1);
      expect(done()).toBe(i === 3);
    }
    expect(el.textContent).toContain('Alla fyra blocken är laddade');
    expect(el.querySelectorAll('.log li').length).toBe(4);
  });
});
