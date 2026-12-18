import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { RatingLab } from './rating-lab';

const EXERCISE = 'v22/komponenter/input-output-model/envags';

describe('RatingLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(RatingLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const card = (i: number) => el.querySelectorAll('section')[i];
    const childValue = (i: number) => card(i).querySelector('p')!.textContent!.trim().at(-1);
    const clickStar = async (i: number, star: number) => {
      card(i).querySelectorAll<HTMLButtonElement>('app-star-rating button')[star - 1].click();
      await fixture.whenStable();
    };
    const parent = () => el.querySelector('.parent code')!.textContent;
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { fixture, el, childValue, clickStar, parent, done };
  }

  it('skickar värdet tillbaka till föräldern med [(value)]', async () => {
    const { childValue, clickStar, parent, done } = await setup();
    await clickStar(0, 5);
    expect(parent()).toContain('5');
    expect(childValue(1)).toBe('5');
    expect(childValue(2)).toBe('5');
    expect(done()).toBe(false);
  });

  it('låter barnet med envägsbindning avvika och blir då klar', async () => {
    const { fixture, el, childValue, clickStar, parent, done } = await setup();
    await clickStar(1, 1);
    expect(childValue(1)).toBe('1');
    expect(parent()).toContain('3');
    expect(done()).toBe(true);

    // Föräldern skriver över barnets värde när den ändrar sin signal.
    Array.from(el.querySelectorAll<HTMLButtonElement>('.actions button'))[2].click();
    await fixture.whenStable();
    expect(childValue(1)).toBe('5');
  });

  it('går inte att ändra när readonly är satt, men är fortfarande fokuserbar', async () => {
    const { fixture, el, childValue, clickStar } = await setup();
    const group = el.querySelectorAll('app-star-rating')[2];
    const buttons = Array.from(group.querySelectorAll<HTMLButtonElement>('button'));
    expect(group.getAttribute('aria-readonly')).toBe('true');
    expect(buttons.every((b) => !b.disabled)).toBe(true);
    expect(buttons.map((b) => b.tabIndex)).toEqual([-1, -1, 0, -1, -1]);

    await clickStar(2, 1);
    group.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await fixture.whenStable();
    expect(childValue(2)).toBe('3');
  });

  it('följer radio-mönstret: ett tabbstopp och piltangenter byter värde', async () => {
    const { fixture, el, childValue, parent } = await setup();
    const group = el.querySelectorAll('app-star-rating')[0];
    const buttons = () => Array.from(group.querySelectorAll<HTMLButtonElement>('button'));
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-label')).toBe('Tvåvägsbindning');
    expect(buttons().map((b) => b.tabIndex)).toEqual([-1, -1, 0, -1, -1]);
    expect(buttons()[2].getAttribute('aria-checked')).toBe('true');

    const press = async (key: string) => {
      group.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      await fixture.whenStable();
    };
    await press('ArrowRight');
    expect(childValue(0)).toBe('4');
    expect(parent()).toContain('4');
    expect(buttons().map((b) => b.tabIndex)).toEqual([-1, -1, -1, 0, -1]);
    expect(document.activeElement).toBe(buttons()[3]);

    await press('ArrowLeft');
    await press('ArrowDown');
    expect(childValue(0)).toBe('2');
    await press('End');
    await press('ArrowUp');
    expect(childValue(0)).toBe('1');
  });
});
