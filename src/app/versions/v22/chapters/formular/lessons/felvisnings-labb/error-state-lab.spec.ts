import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { ErrorStateLab } from './error-state-lab';

const EXERCISE = 'v22/formular/material-formular/felvisning';

describe('ErrorStateLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(ErrorStateLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const inputs = el.querySelectorAll<HTMLInputElement>('input');
    const errors = () => el.querySelectorAll('mat-error').length;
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
      await fixture.whenStable();
    };
    const status = () => el.querySelector('.status')!.textContent!.trim();
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { type, leave, click, errors, status, done };
  }

  it('visar fel först när fältet lämnats med standardmatchern', async () => {
    const { type, leave, errors } = await setup();
    await type(1, 'a');
    expect(errors()).toBe(0);
    await leave(1);
    expect(errors()).toBe(1);
  });

  it('visar fel medan man skriver med ShowOnDirty, men inte för orörda fält vid Skicka', async () => {
    const { type, click, errors, status } = await setup();
    await click('ShowOnDirty');
    await type(1, 'a');
    expect(errors()).toBe(1);
    await click('Återställ');
    await click('Skicka');
    expect(errors()).toBe(0);
    expect(status()).toContain('0 av 2 ogiltiga fält visar fel');
  });

  it('visar alla fel efter Skicka med den egna matchern', async () => {
    const { click, errors, status } = await setup();
    await click('Egen');
    await click('Skicka');
    expect(errors()).toBe(2);
    expect(status()).toContain('2 av 2');
  });

  it('markerar övningen klar när alla tre målen är nådda', async () => {
    const { type, leave, click, done } = await setup();
    await type(0, '');
    await leave(0);
    await click('ShowOnDirty');
    await type(1, 'a');
    expect(done()).toBe(false);
    await click('Egen');
    await click('Skicka');
    expect(done()).toBe(true);
  });
});
