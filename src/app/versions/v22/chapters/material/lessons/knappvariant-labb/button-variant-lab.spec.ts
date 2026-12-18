import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { bedom, ButtonVariantLab } from './button-variant-lab';

const EXERCISE = 'v22/material/komponenter-i-praktiken/valj-knappar';

describe('bedom', () => {
  it('klagar först på flera fyllda knappar', () => {
    expect(bedom(['filled', 'filled', 'filled', 'filled'])).toContain('4 fyllda knappar');
  });

  it('kräver att huvudhandlingen är fylld', () => {
    expect(bedom(['text', 'tonal', 'outlined', 'tonal'])).toContain('Publicera');
  });

  it('godtar tonad och konturerad för sekundära handlingar', () => {
    expect(bedom(['text', 'tonal', 'outlined', 'filled'])).toBe('');
    expect(bedom(['text', 'outlined', 'tonal', 'filled'])).toBe('');
    expect(bedom(['text', 'text', 'tonal', 'filled'])).toContain('Förhandsgranska');
    expect(bedom(['outlined', 'tonal', 'tonal', 'filled'])).toContain('Avbryt');
  });
});

describe('ButtonVariantLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(ButtonVariantLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const choose = async (row: number, value: string) => {
      const group = el.querySelectorAll('mat-button-toggle-group')[row];
      const toggle = Array.from(group.querySelectorAll('mat-button-toggle')).find(
        (t) => t.textContent!.trim() === value,
      )!;
      toggle.querySelector('button')!.click();
      await fixture.whenStable();
    };
    const preview = () =>
      Array.from(el.querySelectorAll('.actions button')).map((b) => ({
        text: b.textContent!.trim(),
        filled: b.classList.contains('mat-mdc-unelevated-button'),
        outlined: b.classList.contains('mat-mdc-outlined-button'),
      }));
    const status = () => el.querySelector('[role="status"]')!;
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    const resetButton = () =>
      Array.from(el.querySelectorAll('button')).find((b) => b.textContent!.trim() === 'Börja om')!;
    return { fixture, el, choose, preview, status, done, resetButton };
  }

  it('har en statusregion från början och namngivna grupper', async () => {
    const { el, status } = await setup();
    expect(status().textContent).toContain('fyllda knappar');
    const labels = Array.from(el.querySelectorAll('mat-button-toggle-group')).map((g) =>
      g.getAttribute('aria-label'),
    );
    expect(new Set(labels).size).toBe(4);
  });

  it('byter utseende på de riktiga Material-knapparna', async () => {
    const { choose, preview } = await setup();
    expect(preview().every((b) => b.filled)).toBe(true);
    await choose(1, 'konturerad');
    expect(preview()[1]).toEqual({ text: 'Förhandsgranska', filled: false, outlined: true });
  });

  it('blir klar när knapparna följer handlingarnas vikt', async () => {
    const { choose, status, done } = await setup();
    await choose(0, 'text');
    await choose(1, 'tonad');
    expect(done()).toBe(false);
    await choose(2, 'konturerad');
    expect(done()).toBe(true);
    expect(status().textContent).toContain('Rätt.');
  });

  it('återställer valen med Börja om', async () => {
    const { fixture, choose, resetButton, preview, status } = await setup();
    await choose(0, 'text');
    resetButton().click();
    await fixture.whenStable();
    expect(preview()[0].filled).toBe(true);
    expect(status().textContent).toContain('4 fyllda knappar');
  });
});
