import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { CARDS, MigrationLab } from './migration-lab';

const EXERCISE = 'v22/formular/fran-reactive-forms/oversatt';

describe('MigrationLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(MigrationLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const pick = async (card: number, option: number) => {
      const group = el.querySelectorAll('mat-radio-group')[card];
      group.querySelectorAll<HTMLInputElement>('input[type="radio"]')[option].click();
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

  const answers = CARDS.map((card) => card.options.findIndex((o) => o.id === card.correct));

  it('har ett rätt svar bland alternativen på varje kort', () => {
    expect(answers.every((i) => i >= 0)).toBe(true);
    expect(new Set(answers).size).toBeGreaterThan(1);
  });

  it('förklarar ett felaktigt val', async () => {
    const { pick, feedback, done } = await setup();
    const reset = CARDS.findIndex((c) => c.id === 'reset');
    await pick(reset, 0);
    expect(feedback()[0].classList).toContain('wrong');
    expect(feedback()[0].textContent).toContain('Värdena står kvar');
    expect(done()).toBe(false);
  });

  it('markerar övningen klar när alla kort är rätt', async () => {
    const { pick, status, done } = await setup();
    for (const [card, option] of answers.entries()) {
      expect(done()).toBe(false);
      await pick(card, option);
    }
    expect(done()).toBe(true);
    expect(status().textContent).toContain('Alla rätt');
  });

  it('nollställs med Börja om', async () => {
    const { pick, click, feedback, status } = await setup();
    expect(status().textContent).toContain(`0 av ${CARDS.length} rätt`);
    await pick(0, answers[0]);
    expect(status().textContent).toContain(`1 av ${CARDS.length} rätt`);
    await click('Börja om');
    expect(feedback().length).toBe(0);
  });

  it('ger varje radiogrupp ett eget namn', async () => {
    const { el } = await setup();
    const labels = Array.from(el.querySelectorAll('mat-radio-group')).map((g) =>
      g.getAttribute('aria-label'),
    );
    expect(new Set(labels).size).toBe(CARDS.length);
  });
});
