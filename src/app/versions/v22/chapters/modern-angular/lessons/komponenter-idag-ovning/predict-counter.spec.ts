import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { PredictCounter } from './predict-counter';

describe('PredictCounter', () => {
  async function setup() {
    const fixture = TestBed.createComponent(PredictCounter);
    fixture.componentRef.setInput('exerciseId', 'v22/modern-angular/komponenter-idag/forutsag');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const guess = async (value: string) => {
      const input = el.querySelector('input')!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
      el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      await fixture.whenStable();
    };
    return { fixture, el, guess, progress: TestBed.inject(ProgressService) };
  }

  it('markerar övningen klar först när förutsägelsen stämmer', async () => {
    const { el, guess, progress } = await setup();
    const done = () =>
      progress.completedExercises().has('v22/modern-angular/komponenter-idag/forutsag');

    await guess('4');
    expect(el.querySelector('.result')?.textContent).toContain('Inte riktigt');
    expect(done()).toBe(false);

    // 0 → 1 → 2 → 4 → 0 → 1 → 2 → 3
    await guess('3');
    expect(el.querySelector('.result')?.textContent).toContain('Rätt!');
    expect(done()).toBe(true);
  });

  it('visar varje steg när man kör klicken', async () => {
    const { fixture, el, guess } = await setup();
    await guess('1');
    Array.from(el.querySelectorAll('button'))
      .find((b) => b.textContent?.includes('steg för steg'))!
      .click();
    await fixture.whenStable();
    const values = Array.from(el.querySelectorAll('.trace tbody tr td:last-child')).map((td) =>
      td.textContent?.trim(),
    );
    expect(values).toEqual(['1', '2', '4', '0', '1', '2', '3']);
  });
});
