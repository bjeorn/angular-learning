import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { SelectorLab } from './selector-lab';

const EXERCISE = 'v22/testning/harnesses-och-routing/tal-uppdateringen';

describe('SelectorLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(SelectorLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const pick = async (group: number, option: number) => {
      el.querySelectorAll('mat-radio-group')
        [group].querySelectorAll<HTMLInputElement>('input')
        [option].click();
      await fixture.whenStable();
    };
    const toggle = async () => {
      el.querySelector<HTMLButtonElement>('mat-slide-toggle button')!.click();
      await fixture.whenStable();
    };
    const outcomes = () => Array.from(el.querySelectorAll('.utfall')).map((p) => p.classList[1]);
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, pick, toggle, outcomes, done };
  }

  it('har målets statusregion i mallen från början', async () => {
    const { el } = await setup();
    const goal = el.querySelector('.goal[role="status"]');
    expect(goal).not.toBeNull();
    expect(goal!.textContent!.trim()).toBe('');
  });

  it('låter allt gå igenom före ändringen', async () => {
    const { pick, outcomes, done } = await setup();
    await pick(0, 0);
    await pick(1, 1);
    await pick(2, 1);
    expect(outcomes()).toEqual(['haller', 'haller', 'haller']);
    expect(done()).toBe(false);
  });

  it('visar vad som går sönder efter ändringen och blir klar med harnesses', async () => {
    const { pick, toggle, outcomes, done } = await setup();
    await pick(0, 0);
    await pick(1, 1);
    await pick(2, 1);
    await toggle();
    expect(outcomes()).toEqual(['sonder', 'sonder', 'fel-sak']);
    expect(done()).toBe(false);
    await pick(0, 2);
    await pick(1, 2);
    await pick(2, 2);
    expect(outcomes()).toEqual(['haller', 'haller', 'haller']);
    expect(done()).toBe(true);
  });
});
