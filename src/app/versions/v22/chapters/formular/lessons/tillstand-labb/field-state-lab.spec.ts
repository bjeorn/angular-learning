import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { FieldStateLab } from './field-state-lab';

const EXERCISE = 'v22/formular/signal-forms/dirty-och-touched';

describe('FieldStateLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(FieldStateLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const inputs = el.querySelectorAll<HTMLInputElement>('input');
    const row = (i: number) =>
      Array.from(el.querySelectorAll('tbody tr')[i].querySelectorAll('td')).map((td) =>
        td.textContent!.trim(),
      );
    const type = async (i: number, text: string) => {
      inputs[i].value = text;
      inputs[i].dispatchEvent(new Event('input', { bubbles: true }));
      await fixture.whenStable();
    };
    const leave = async (i: number) => {
      inputs[i].dispatchEvent(new FocusEvent('blur'));
      inputs[i].dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      await fixture.whenStable();
    };
    const click = async (label: string) => {
      Array.from(el.querySelectorAll<HTMLButtonElement>('button'))
        .find((b) => b.textContent?.includes(label))!
        .click();
      await fixture.whenStable();
    };
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, row, type, leave, click, done };
  }

  it('visar fel för tomma fält från början', async () => {
    const { row } = await setup();
    // value, touched, dirty, valid, errors
    expect(row(0)).toEqual(["''", 'false', 'false', 'false', 'required']);
  });

  it('blir dirty vid inmatning och touched när fältet lämnas', async () => {
    const { row, type, leave, done } = await setup();
    await type(0, 'ada@');
    expect(row(0).slice(0, 3)).toEqual(["'ada@'", 'false', 'true']);
    expect(row(0)[4]).toBe('email');
    expect(done()).toBe(false);
    await leave(1);
    expect(row(1).slice(1, 3)).toEqual(['true', 'false']);
    expect(done()).toBe(true);
  });

  it('gör inte fältet dirty när värdet sätts från kod', async () => {
    const { row, click } = await setup();
    await click('Sätt e-post från kod');
    expect(row(0)).toEqual(["'ada@example.com'", 'false', 'false', 'true', '–']);
  });

  it('återställer värde, touched och dirty', async () => {
    const { row, type, leave, click } = await setup();
    await type(0, 'x');
    await leave(0);
    await click('Återställ');
    expect(row(0).slice(0, 3)).toEqual(["''", 'false', 'false']);
  });
});
