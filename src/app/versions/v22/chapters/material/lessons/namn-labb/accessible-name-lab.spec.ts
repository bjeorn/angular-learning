import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { AccessibleNameLab, KNAPPAR, tillgangligtNamn } from './accessible-name-lab';

const EXERCISE = 'v22/material/tillganglighet/namnge-knappar';

describe('tillgangligtNamn', () => {
  const ta = KNAPPAR[1];

  it('saknar namn när ikonen är dold som standard', () => {
    expect(tillgangligtNamn(ta, 'inget', false)).toBe('');
  });

  it('använder ligaturen när ikonen inte är dold, före title', () => {
    expect(tillgangligtNamn(ta, 'inget', true)).toBe('delete');
    expect(tillgangligtNamn(ta, 'title', true)).toBe('delete');
    expect(tillgangligtNamn(ta, 'title', false)).toBe('Ta bort');
  });

  it('låter aria-label vinna', () => {
    expect(tillgangligtNamn(ta, 'aria-label', true)).toBe('Ta bort');
  });
});

describe('AccessibleNameLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(AccessibleNameLab);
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
    const said = () => Array.from(el.querySelectorAll('.said')).map((td) => td.textContent!.trim());
    const preview = () =>
      Array.from(el.querySelectorAll('.toolbar button')).map((b) => b.getAttribute('aria-label'));
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, choose, said, preview, done };
  }

  it('grupperar förhandsvisningen som en namngiven grupp, inte en toolbar', async () => {
    const { el } = await setup();
    const rad = el.querySelector('.toolbar')!;
    expect(rad.getAttribute('role')).toBe('group');
    expect(rad.getAttribute('aria-label')).toBe('Förhandsvisning');
  });

  it('visar att knapparna saknar namn från början', async () => {
    const { said } = await setup();
    expect(said()).toEqual(['"knapp"', '"knapp"', '"knapp"']);
  });

  it('blir klar när alla knappar har aria-label', async () => {
    const { choose, said, preview, done } = await setup();
    await choose(0, 'aria-label');
    await choose(1, 'title');
    expect(said()).toEqual(['"Redigera, knapp"', '"Ta bort, knapp"', '"knapp"']);
    expect(done()).toBe(false);
    await choose(1, 'aria-label');
    await choose(2, 'aria-label');
    expect(preview()).toEqual(['Redigera', 'Ta bort', 'Dela']);
    expect(done()).toBe(true);
  });
});
