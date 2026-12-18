import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { SignupLab } from './signup-lab';

const EXERCISE = 'v22/formular/validering/foretagskund';

describe('SignupLab', () => {
  async function setup() {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const fixture = TestBed.createComponent(SignupLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const input = (label: string) =>
      Array.from(el.querySelectorAll('label'))
        .find((l) => l.textContent?.includes(label))!
        .querySelector('input')!;
    const type = async (label: string, text: string) => {
      const i = input(label);
      i.value = text;
      i.dispatchEvent(new Event('input'));
      i.dispatchEvent(new FocusEvent('blur'));
      await fixture.whenStable();
    };
    const check = async (label: string) => {
      const i = input(label);
      i.click();
      await fixture.whenStable();
    };
    const submit = async () => {
      el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      await vi.advanceTimersByTimeAsync(400);
      await fixture.whenStable();
    };
    const errors = () =>
      Array.from(el.querySelectorAll('.state li code')).map((c) => c.textContent!.trim());
    const shownErrors = () =>
      Array.from(el.querySelectorAll('app-field-error .error')).map((e) => e.textContent!.trim());
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, type, check, submit, errors, shownErrors, done };
  }

  afterEach(() => vi.useRealTimers());

  async function fillPerson(type: (label: string, text: string) => Promise<void>) {
    await type('Namn', 'Ada');
    await type('E-post', 'ada@example.com');
    await type('Lösenord', 'hemligt123');
    await type('Upprepa', 'hemligt123');
  }

  it('visar felen först när man försöker skicka', async () => {
    const { submit, shownErrors, errors } = await setup();
    expect(shownErrors()).toEqual([]);
    expect(errors()).toContain('required');
    await submit();
    expect(shownErrors()).toContain('Ange ditt namn');
  });

  it('jämför lösenorden', async () => {
    const { type, shownErrors } = await setup();
    await type('Lösenord', 'hemligt123');
    await type('Upprepa', 'hemligt12');
    expect(shownErrors()).toEqual(['Lösenorden är inte lika']);
    await type('Lösenord', 'hemligt12');
    expect(shownErrors()).toEqual([]);
  });

  it('validerar organisationsnumret bara för företag', async () => {
    const { el, type, check, submit, errors, done } = await setup();
    await fillPerson(type);
    expect(errors()).toEqual([]);
    expect(el.textContent).not.toContain('Organisationsnummer');

    await check('företag');
    expect(errors()).toEqual(['required']);
    await type('Organisationsnummer', '5566778899');
    expect(errors()).toEqual(['pattern']);
    await type('Organisationsnummer', '556677-8899');
    await submit();
    expect(el.querySelector('.sent')?.textContent).toContain('företag 556677-8899');
    expect(done()).toBe(true);
  });

  it('kopplar felet till fältet bara när det visas', async () => {
    const { el, type } = await setup();
    const namn = () =>
      Array.from(el.querySelectorAll('label'))
        .find((l) => l.textContent?.includes('Namn'))!
        .querySelector('input')!;
    expect(namn().hasAttribute('aria-describedby')).toBe(false);
    expect(namn().getAttribute('aria-invalid')).toBe('false');

    await type('Namn', '');
    expect(namn().getAttribute('aria-describedby')).toBe('fel-namn');
    expect(namn().getAttribute('aria-invalid')).toBe('true');
    expect(el.querySelector('#fel-namn')?.textContent).toContain('Ange ditt namn');
    expect(el.querySelector('#fel-namn')?.closest('[aria-live]')).not.toBeNull();

    await type('Namn', 'Ada');
    expect(namn().hasAttribute('aria-describedby')).toBe(false);
    expect(el.querySelector('#fel-namn')).toBeNull();
  });

  it('blir inte klar som privatperson', async () => {
    const { el, type, submit, done } = await setup();
    await fillPerson(type);
    await submit();
    expect(el.querySelector('.sent')).not.toBeNull();
    expect(done()).toBe(false);
  });
});
