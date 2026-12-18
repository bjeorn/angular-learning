import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { BAKGRUNDER, bedom, ColorRoleLab, TEXTFARGER } from './color-role-lab';

const EXERCISE = 'v22/material/tema-och-tokens/ratt-par';

describe('bedom', () => {
  const bg = (id: string) => BAKGRUNDER.find((f) => f.id === id)!;
  const tx = (id: string) => TEXTFARGER.find((f) => f.id === id)!;

  it('underkänner hårdkodade färger', () => {
    expect(bedom(bg('vit'), tx('on-surface'))).toBe('hardkodad');
    expect(bedom(bg('primary-container'), tx('mork'))).toBe('hardkodad');
  });

  it('skiljer på rätt och fel par', () => {
    expect(bedom(bg('primary-container'), tx('on-surface'))).toBe('fel-par');
    expect(bedom(bg('primary-container'), tx('on-primary-container'))).toBe('ratt');
    expect(bedom(bg('surface-container'), tx('on-surface'))).toBe('ratt');
    expect(bedom(bg('tertiary'), tx('on-tertiary'))).toBe('ratt');
  });
});

describe('ColorRoleLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(ColorRoleLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const pick = async (group: string, text: string) => {
      const radios = el.querySelectorAll(`mat-radio-group[aria-label="${group}"] mat-radio-button`);
      const radio = Array.from(radios).find((r) => r.textContent!.trim() === text)!;
      radio.querySelector<HTMLInputElement>('input')!.click();
      await fixture.whenStable();
    };
    const feedback = () => el.querySelector('.feedback')!.className;
    const banners = () =>
      Array.from(el.querySelectorAll<HTMLElement>('.banner')).map((b) => b.style.background);
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { pick, feedback, banners, done };
  }

  it('börjar med hårdkodade färger i båda förhandsvisningarna', async () => {
    const { feedback, banners, done } = await setup();
    expect(feedback()).toContain('hardkodad');
    expect(banners()).toEqual(['rgb(255, 255, 255)', 'rgb(255, 255, 255)']);
    expect(done()).toBe(false);
  });

  it('blir klar när bakgrund och text är ett par', async () => {
    const { pick, feedback, done } = await setup();
    await pick('Bakgrund', 'primary-container');
    await pick('Textfärg', 'on-surface');
    expect(feedback()).toContain('fel-par');
    expect(done()).toBe(false);
    await pick('Textfärg', 'on-primary-container');
    expect(feedback()).toContain('ratt');
    expect(done()).toBe(true);
  });
});
