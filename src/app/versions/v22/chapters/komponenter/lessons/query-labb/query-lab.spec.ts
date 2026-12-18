import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { QUERY_ROUNDS, QueryLab } from './query-lab';

const EXERCISE = 'v22/komponenter/innehallsprojektion/queries';

/** Svaren enligt guiden: contentChild söker i ättlingar, contentChildren bara direkta barn. */
const EXPECTED = ['[A]', '[A, B]', 'C', 'undefined'];

describe('QueryLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(QueryLab);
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
    return { fixture, el, buttons, button, click, feedback, done };
  }

  it('läser svaren från riktiga queries, som följer guiden', async () => {
    const { fixture } = await setup();
    const lab = fixture.componentInstance;
    expect(QUERY_ROUNDS.map((round) => lab.resultOf(round))).toEqual(EXPECTED);
    for (const [i, round] of QUERY_ROUNDS.entries()) {
      expect(round.options).toContain(EXPECTED[i]);
    }
  });

  it('ger tips vid fel svar och förklaring vid rätt', async () => {
    const { click, feedback } = await setup();
    await click('[A, B]');
    expect(feedback()).toContain('Inte riktigt');
    await click('[A]');
    expect(feedback()).toContain('Rätt, Angular ger [A]');
  });

  it('markerar övningen klar när alla frågor fått rätt svar', async () => {
    const { el, click, done } = await setup();
    for (const [i, answer] of EXPECTED.entries()) {
      expect(done()).toBe(false);
      await click(answer);
      if (i < EXPECTED.length - 1) await click('Nästa fråga');
    }
    expect(done()).toBe(true);
    expect(el.querySelector('.goal')).not.toBeNull();
  });

  it('har levande regioner från början, unika knappnamn och nollställs vid Börja om', async () => {
    const { el, buttons, click } = await setup();
    expect(el.querySelectorAll('[role="status"]').length).toBe(2);
    const names = buttons().map((b) => b.textContent!.trim());
    expect(new Set(names).size).toBe(names.length);
    await click('[A]');
    expect(el.textContent).toContain('Rätt: 1 av');
    await click('Börja om');
    expect(el.textContent).toContain('Rätt: 0 av');
    expect(el.querySelector('.feedback')!.textContent!.trim()).toBe('');
  });
});
