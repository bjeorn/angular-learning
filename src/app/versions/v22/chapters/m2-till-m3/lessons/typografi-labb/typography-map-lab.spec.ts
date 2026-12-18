import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { antalRatt, M3_NIVAER, RADER, TypographyMapLab } from './typography-map-lab';

const EXERCISE = 'v22/m2-till-m3/vad-andrades/typografi';

describe('typografimappningen', () => {
  it('har 15 M3-nivåer och bara giltiga svar', () => {
    expect(M3_NIVAER.length).toBe(15);
    for (const rad of RADER) expect(M3_NIVAER).toContain(rad.m3);
  });

  it('räknar rätt svar', () => {
    expect(antalRatt(RADER.map(() => null))).toBe(0);
    expect(antalRatt(RADER.map((r) => r.m3))).toBe(RADER.length);
  });
});

describe('TypographyMapLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(TypographyMapLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const valj = async (m2: string, niva: string) => {
      const select = el.querySelector<HTMLSelectElement>(`select[aria-label="M3-nivå för ${m2}"]`)!;
      select.value = niva;
      select.dispatchEvent(new Event('change'));
      await fixture.whenStable();
    };
    const status = () => el.querySelector('.feedback')!.textContent!;
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, valj, status, done };
  }

  it('förhandsvisar vald nivå med temats variabel', async () => {
    const { el, valj } = await setup();
    await valj('headline-1', 'display-large');
    const preview = el.querySelector<HTMLElement>('tbody tr .preview')!;
    expect(preview.getAttribute('style')).toContain('--mat-sys-display-large');
  });

  it('blir klar först när alla rader stämmer', async () => {
    const { valj, status, done } = await setup();
    for (const rad of RADER.slice(0, -1)) await valj(rad.m2, rad.m3);
    await valj('caption', 'body-small');
    expect(status()).toContain('5 av 6');
    expect(done()).toBe(false);
    await valj('caption', 'label-small');
    expect(status()).toContain('Alla sex');
    expect(done()).toBe(true);
  });
});
