import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { DensityLab, MAL, TATHETER } from './density-lab';

const EXERCISE = 'v22/material/typografi-form-tathet/tathet';

describe('TATHETER', () => {
  it('har -1 som tätaste nivå utan förluster', () => {
    expect(MAL).toBe(-1);
    expect(TATHETER.map((t) => t.varde)).toEqual([0, -1, -2, -3]);
  });
});

describe('DensityLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(DensityLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const valj = async (text: string) => {
      Array.from(el.querySelectorAll('mat-button-toggle button'))
        .find((b) => b.textContent!.trim() === text)!
        .dispatchEvent(new MouseEvent('click'));
      await fixture.whenStable();
    };
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, valj, done };
  }

  it('sätter täthetsklassen och visar koden', async () => {
    const { el, valj } = await setup();
    expect(el.querySelector('.preview')!.classList).toContain('d0');
    await valj('-2');
    expect(el.querySelector('.preview')!.classList).toContain('d2');
    expect(el.querySelector('pre')!.textContent).toContain('density: -2');
    expect(el.querySelector('.feedback')!.textContent).toContain('etiketten är borta');
  });

  it('blir klar vid -1', async () => {
    const { el, valj, done } = await setup();
    await valj('-3');
    expect(done()).toBe(false);
    await valj('-1');
    expect(done()).toBe(true);
    expect(el.querySelector('.feedback')!.textContent).toContain('Rätt');
  });
});
