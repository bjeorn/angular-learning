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

  it('går inte att ändra när readonly är satt', async () => {
    const { el } = await setup();
    const buttons = el.querySelectorAll<HTMLButtonElement>('section')[2].querySelectorAll('button');
    expect(Array.from(buttons).every((b) => b.disabled)).toBe(true);
  });
});
