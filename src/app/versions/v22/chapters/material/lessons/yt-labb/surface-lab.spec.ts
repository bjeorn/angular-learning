import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { antalRatt, DELAR, SurfaceLab, textroll, YTOR } from './surface-lab';

const EXERCISE = 'v22/material/fargsystemet/ytor';

describe('ytorna', () => {
  it('har bara svar som finns bland alternativen', () => {
    for (const del of DELAR) expect(YTOR).toContain(del.yta);
    expect(antalRatt(DELAR.map((d) => d.yta))).toBe(DELAR.length);
  });

  it('väljer textroll efter yta', () => {
    expect(textroll('surface-container-high')).toBe('on-surface');
    expect(textroll('inverse-surface')).toBe('inverse-on-surface');
  });
});

describe('SurfaceLab', () => {
  it('färgar förhandsvisningen och blir klar när alla ytor stämmer', async () => {
    const fixture = TestBed.createComponent(SurfaceLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    const valj = async (namn: string, yta: string) => {
      const select = el.querySelector<HTMLSelectElement>(`select[aria-label="Yta för ${namn}"]`)!;
      select.value = yta;
      select.dispatchEvent(new Event('change'));
      await fixture.whenStable();
    };

    await valj('Snackbar', 'inverse-surface');
    const snackbar = Array.from(el.querySelectorAll<HTMLElement>('.part')).find((p) =>
      p.textContent!.includes('Snackbar'),
    )!;
    expect(snackbar.getAttribute('style')).toContain('--mat-sys-inverse-on-surface');

    for (const del of DELAR.slice(0, -1)) await valj(del.namn, del.yta);
    expect(done()).toBe(true);
    expect(el.querySelector('.feedback')!.textContent).toContain('Samma ytor som Material 22');
  });

  it('markerar fel först när man ber om det', async () => {
    const fixture = TestBed.createComponent(SurfaceLab);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.part.fel')).toBeNull();
    Array.from(el.querySelectorAll('button'))
      .find((b) => b.textContent!.includes('Visa vilka'))!
      .click();
    await fixture.whenStable();
    expect(el.querySelectorAll('.part.fel').length).toBe(DELAR.length * 2);
  });
});
