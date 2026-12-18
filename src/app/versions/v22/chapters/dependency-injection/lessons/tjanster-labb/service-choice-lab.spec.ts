import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { SCENARIOS, ServiceChoiceLab } from './service-choice-lab';

const EXERCISE = 'v22/dependency-injection/tjanster/valj-tjanst';

describe('ServiceChoiceLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(ServiceChoiceLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const pick = async (scenario: number, choice: number) => {
      const group = el.querySelectorAll('mat-radio-group')[scenario];
      group.querySelectorAll<HTMLInputElement>('input[type="radio"]')[choice].click();
      await fixture.whenStable();
    };
    const click = async (label: string) => {
      Array.from(el.querySelectorAll('button'))
        .find((b) => b.textContent?.includes(label))!
        .click();
      await fixture.whenStable();
    };
    const feedback = () => Array.from(el.querySelectorAll('.feedback'));
    const status = () => el.querySelector('[role="status"]')!;
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, pick, click, feedback, status, done };
  }

  // Index för rätt val i varje situation, i den ordning de visas.
  const answers = [0, 1, 2, 3];

  it('har en situation för varje val', () => {
    expect(SCENARIOS.map((s) => s.correct)).toEqual(['service', 'lokal', 'async', 'injectable']);
  });

  it('förklarar ett felaktigt val', async () => {
    const { pick, feedback, done } = await setup();
    await pick(1, 0);
    expect(feedback()[0].classList).toContain('wrong');
    expect(feedback()[0].textContent).toContain('skriver över varandras utkast');
    expect(done()).toBe(false);
  });

  it('markerar övningen klar när alla fyra är rätt', async () => {
    const { pick, status, done } = await setup();
    for (const [scenario, choice] of answers.entries()) {
      expect(done()).toBe(false);
      await pick(scenario, choice);
    }
    expect(done()).toBe(true);
    expect(status().textContent).toContain('Alla fyra rätt');
  });

  it('har statusregionen från början och nollställs med Börja om', async () => {
    const { pick, click, feedback, status } = await setup();
    expect(status().textContent).toContain('0 av 4 rätt');
    await pick(0, 0);
    expect(status().textContent).toContain('1 av 4 rätt');
    await click('Börja om');
    expect(feedback().length).toBe(0);
    expect(status().textContent).toContain('0 av 4 rätt');
  });

  it('ger varje radiogrupp ett eget namn', async () => {
    const { el } = await setup();
    const labels = Array.from(el.querySelectorAll('mat-radio-group')).map((g) =>
      g.getAttribute('aria-label'),
    );
    expect(new Set(labels).size).toBe(SCENARIOS.length);
  });
});
