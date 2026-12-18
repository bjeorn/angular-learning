import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { CASES, InputBindingLab } from './input-binding-lab';

const EXERCISE = 'v22/routing/parametrar-och-input/vilka-inputs';

describe('InputBindingLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(InputBindingLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const groups = () => Array.from(el.querySelectorAll('mat-radio-group'));
    const pick = async (group: number, option: string) => {
      const buttons = Array.from(groups()[group].querySelectorAll('mat-radio-button'));
      buttons
        .find((b) => b.textContent!.trim() === option)!
        .querySelector<HTMLInputElement>('input')!
        .click();
      await fixture.whenStable();
    };
    const click = async (label: string) => {
      Array.from(el.querySelectorAll('button'))
        .find((b) => b.textContent?.includes(label))!
        .click();
      await fixture.whenStable();
    };
    const status = () => el.querySelector('[role="status"]')!;
    const feedback = () => Array.from(el.querySelectorAll('.feedback'));
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { groups, pick, click, status, feedback, done };
  }

  const correct = CASES.flatMap((c) => c.inputs.map((q) => q.correct));

  it('visar en radiogrupp per input med unika namn', async () => {
    const { groups } = await setup();
    expect(groups().length).toBe(correct.length);
    const labels = groups().map((g) => g.getAttribute('aria-label'));
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('säger till när ett svar är fel', async () => {
    const { pick, feedback, done } = await setup();
    await pick(0, "'9'");
    expect(feedback()[0].classList).toContain('wrong');
    expect(done()).toBe(false);
  });

  it('markerar övningen klar när alla svar är rätt', async () => {
    const { pick, status, done } = await setup();
    for (const [i, value] of correct.entries()) {
      expect(done()).toBe(false);
      await pick(i, value);
    }
    expect(done()).toBe(true);
    expect(status().textContent).toContain('Alla rätt');
  });

  it('har statusregionen från början och nollställs med Börja om', async () => {
    const { pick, click, status, feedback } = await setup();
    expect(status().textContent).toContain(`0 av ${correct.length} rätt`);
    await pick(0, correct[0]);
    expect(status().textContent).toContain(`1 av ${correct.length} rätt`);
    await click('Börja om');
    expect(feedback().length).toBe(0);
    expect(status().textContent).toContain(`0 av ${correct.length} rätt`);
  });
});
