import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { ExpressionLab, ROUNDS } from './expression-lab';

const EXERCISE = 'v22/templates/bindningar/uttryck';

describe('ExpressionLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(ExpressionLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const buttons = () => Array.from(el.querySelectorAll('button'));
    const button = (label: string) => buttons().find((b) => b.textContent?.trim() === label)!;
    const click = async (label: string) => {
      button(label).click();
      await fixture.whenStable();
    };
    const feedback = () => el.querySelector('.feedback')!.textContent!.trim();
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, buttons, button, click, feedback, done };
  }

  it('visar ett tips vid fel svar och en förklaring vid rätt svar', async () => {
    const { click, feedback } = await setup();
    await click('null');
    expect(feedback()).toContain('Inte riktigt');
    await click('Okänd');
    expect(feedback()).toContain('Rätt: mallen visar Okänd');
  });

  it('markerar övningen klar först när alla uttryck fått rätt svar', async () => {
    const { el, click, done } = await setup();
    for (const [i, round] of ROUNDS.entries()) {
      expect(done()).toBe(false);
      await click(round.answer);
      if (i < ROUNDS.length - 1) await click('Nästa uttryck');
    }
    expect(done()).toBe(true);
    expect(el.querySelector('.goal')).not.toBeNull();
  });

  it('har levande regioner från början och nollställer allt vid Börja om', async () => {
    const { el, click } = await setup();
    expect(el.querySelectorAll('[role="status"]').length).toBe(2);
    await click('Okänd');
    expect(el.textContent).toContain('Rätt: 1 av');
    await click('Börja om');
    expect(el.textContent).toContain('Rätt: 0 av');
    expect(el.querySelector('.feedback')!.textContent!.trim()).toBe('');
  });

  it('ger knapparna unika tillgängliga namn och markerar valt svar', async () => {
    const { buttons, button, click } = await setup();
    const names = buttons().map((b) => b.textContent!.trim());
    expect(new Set(names).size).toBe(names.length);
    await click('Okänd');
    expect(button('Okänd').getAttribute('aria-pressed')).toBe('true');
    expect(button('null').getAttribute('aria-pressed')).toBe('false');
  });
});
