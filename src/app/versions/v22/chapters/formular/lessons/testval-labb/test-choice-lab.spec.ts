import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { TEST_SCENARIOS, TestChoiceLab } from './test-choice-lab';

const EXERCISE = 'v22/formular/designa-och-testa/vilket-test';

describe('TestChoiceLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(TestChoiceLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const pick = async (scenario: number, label: 'Isolerat' | 'Komponent') => {
      const group = el.querySelectorAll('mat-button-toggle-group')[scenario];
      Array.from(group.querySelectorAll<HTMLButtonElement>('button'))
        .find((b) => b.textContent?.includes(label))!
        .click();
      await fixture.whenStable();
    };
    const feedback = () => Array.from(el.querySelectorAll('.feedback'));
    const status = () => el.querySelector('[role="status"]')!.textContent!;
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, pick, feedback, status, done };
  }

  it('har båda testsätten bland de rätta svaren', () => {
    expect(new Set(TEST_SCENARIOS.map((s) => s.correct))).toEqual(
      new Set(['isolerat', 'komponent']),
    );
  });

  it('förklarar ett felaktigt val', async () => {
    const { pick, feedback, done } = await setup();
    await pick(0, 'Komponent');
    expect(feedback()[0].classList).toContain('wrong');
    expect(done()).toBe(false);
  });

  it('markerar övningen klar när alla val är rätt', async () => {
    const { pick, status, done } = await setup();
    for (const [i, s] of TEST_SCENARIOS.entries()) {
      await pick(i, s.correct === 'isolerat' ? 'Isolerat' : 'Komponent');
    }
    expect(done()).toBe(true);
    expect(status()).toContain('Alla rätt');
  });
});
