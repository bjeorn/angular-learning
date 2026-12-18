import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { CustomControlLab } from './custom-control-lab';

const EXERCISE = 'v22/formular/skicka-och-egna-kontroller/egen-kontroll';

describe('CustomControlLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(CustomControlLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const checkbox = (label: string) =>
      Array.from(el.querySelectorAll('label'))
        .find((l) => l.textContent?.includes(label))!
        .querySelector('input')!;
    const toggle = async (label: string) => {
      checkbox(label).click();
      await fixture.whenStable();
    };
    const star = (n: number) =>
      el.querySelector<HTMLButtonElement>(`app-lab-betyg button[aria-label="${n} av 5"]`)!;
    const leave = async () => {
      star(1).dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
      await fixture.whenStable();
    };
    const click = async (label: string) => {
      Array.from(el.querySelectorAll('button'))
        .find((b) => b.textContent?.trim() === label)!
        .click();
      await fixture.whenStable();
    };
    const state = (name: string) =>
      Array.from(el.querySelectorAll('.state tr'))
        .find((r) => r.querySelector('th')!.textContent!.includes(name))!
        .querySelector('td')!
        .textContent!.trim();
    const status = () => el.querySelector('.handelse')!.textContent!.trim();
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    const stable = () => fixture.whenStable();
    return { el, toggle, star, leave, click, state, status, done, stable };
  }

  it('gör fältet dirty när kontrollen skriver till value', async () => {
    const { star, state, stable } = await setup();
    expect(state('dirty()')).toBe('false');
    star(4).click();
    await stable();
    expect(state('value()')).toBe('4');
    expect(state('dirty()')).toBe('true');
  });

  it('blir inte touched utan touch, men med', async () => {
    const { toggle, leave, state, status } = await setup();
    await leave();
    expect(state('touched()')).toBe('false');
    expect(status()).toContain('ingen touch');

    await toggle('touch = output()');
    await leave();
    expect(state('touched()')).toBe('true');
  });

  it('visar felet i kontrollen bara när invalid används', async () => {
    const { el, toggle } = await setup();
    const group = () => el.querySelector('app-lab-betyg [role=group]')!;
    expect(group().classList).not.toContain('ogiltig');
    await toggle('invalid = input(false)');
    expect(group().classList).toContain('ogiltig');
  });

  it('spärrar stjärnorna bara när disabled används', async () => {
    const { toggle, star } = await setup();
    await toggle('Lås betyget');
    expect(star(3).disabled).toBe(false);
    await toggle('disabled = input(false)');
    expect(star(3).disabled).toBe(true);
  });

  it('markerar övningen klar när alla steg är gjorda, och Börja om nollställer', async () => {
    const { el, toggle, leave, click, done } = await setup();
    await leave();
    await toggle('touch = output()');
    await leave();
    await toggle('invalid = input(false)');
    expect(done()).toBe(false);
    await toggle('disabled = input(false)');
    await toggle('Lås betyget');
    expect(done()).toBe(true);
    expect(el.querySelector('.goal')).not.toBeNull();

    await click('Börja om');
    expect(el.querySelector('.goal')).toBeNull();
    expect(el.querySelectorAll('li.done').length).toBe(0);
    expect(el.querySelector('.goal-region')!.getAttribute('role')).toBe('status');
  });

  it('nollställer fältets tillstånd utan att tappa stegen', async () => {
    const { toggle, leave, click, state, el } = await setup();
    await toggle('touch = output()');
    await leave();
    expect(state('touched()')).toBe('true');
    await click('Nollställ fältet');
    expect(state('touched()')).toBe('false');
    expect(el.querySelectorAll('li.done').length).toBe(1);
  });
});
