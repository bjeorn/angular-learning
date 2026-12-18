import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { OrderLinesLab } from './order-lines-lab';

const EXERCISE = 'v22/formular/listor-och-underformular/orderrader';

describe('OrderLinesLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(OrderLinesLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const text = (selector: string) => el.querySelector(selector)!.textContent!.trim();
    const click = async (label: string) => {
      Array.from(el.querySelectorAll<HTMLButtonElement>('button'))
        .find((b) => b.textContent?.includes(label) || b.getAttribute('aria-label') === label)!
        .click();
      await fixture.whenStable();
    };
    const fillRow = async (i: number, artikel: string, antal: string) => {
      const row = el.querySelectorAll('fieldset')[i];
      const select = row.querySelector('select')!;
      select.value = artikel;
      // Som i en webbläsare: en select skickar både input och change.
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
      const input = row.querySelector('input')!;
      input.value = antal;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await fixture.whenStable();
    };
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, text, click, fillRow, done };
  }

  it('börjar med en tom rad som gör ordern ogiltig', async () => {
    const { text } = await setup();
    expect(text('.count')).toBe('1');
    expect(text('.own')).toBe('–');
    expect(text('.summary')).toBe('1 fel');
    expect(text('.valid')).toBe('false');
  });

  it('ger nya rader samma regler och visar listans eget fel när den är tom', async () => {
    const { text, click } = await setup();
    await click('Lägg till rad');
    expect(text('.count')).toBe('2');
    expect(text('.summary')).toBe('2 fel');
    await click('Ta bort rad 1');
    await click('Ta bort rad 1');
    expect(text('.count')).toBe('0');
    expect(text('.own')).toBe('Ordern behöver minst en rad');
  });

  it('behåller radernas värden när en rad i mitten tas bort', async () => {
    const { el, text, click, fillRow } = await setup();
    await click('Lägg till rad');
    await click('Lägg till rad');
    await fillRow(0, 'Kaffe', '1');
    await fillRow(1, 'Te', '2');
    await fillRow(2, 'Smörgås', '3');
    await click('Ta bort rad 2');
    const values = Array.from(el.querySelectorAll('select')).map((s) => s.value);
    expect(values).toEqual(['Kaffe', 'Smörgås']);
    expect(text('.summary')).toBe('0 fel');
  });

  it('markerar övningen klar med en borttagen rad och tre giltiga rader', async () => {
    const { click, fillRow, done, text } = await setup();
    for (let i = 0; i < 3; i++) await click('Lägg till rad');
    await click('Ta bort rad 4');
    await fillRow(0, 'Kaffe', '1');
    await fillRow(1, 'Te', '2');
    expect(done()).toBe(false);
    await fillRow(2, 'Kanelbulle', '3');
    expect(text('.valid')).toBe('true');
    expect(done()).toBe(true);
  });
});
