import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { bedom, M2LeftoversLab, MALL } from './m2-leftovers-lab';

const EXERCISE = 'v22/m2-till-m3/komponenter-som-andrats/m2-rester';
const RESTER = MALL.flatMap((rad, i) => (rad.rest ? [i] : []));

describe('bedom', () => {
  it('kräver exakt rätt rader', () => {
    expect(RESTER.length).toBe(6);
    expect(bedom(new Set())).toBe('saknas');
    expect(bedom(new Set(RESTER.slice(1)))).toBe('saknas');
    expect(bedom(new Set([...RESTER, MALL.findIndex((r) => !r.rest)]))).toBe('for-manga');
    expect(bedom(new Set(RESTER))).toBe('klar');
  });
});

describe('M2LeftoversLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(M2LeftoversLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const markera = async (i: number) => {
      el.querySelectorAll<HTMLInputElement>('mat-checkbox input')[i].click();
      await fixture.whenStable();
    };
    const knapp = async (text: string) => {
      Array.from(el.querySelectorAll('button'))
        .find((b) => b.textContent!.includes(text))!
        .click();
      await fixture.whenStable();
    };
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, markera, knapp, done };
  }

  it('visar förklaringar först efter rättning', async () => {
    const { el, markera, knapp } = await setup();
    await markera(RESTER[0]);
    expect(el.querySelector('.why')).toBeNull();
    await knapp('Rätta');
    expect(el.querySelectorAll('.why').length).toBe(RESTER.length);
    expect(el.querySelector('.feedback')!.textContent).toContain('fler rader');
  });

  it('blir klar när alla rester är markerade och rättade', async () => {
    const { el, markera, knapp, done } = await setup();
    for (const i of RESTER) await markera(i);
    expect(done()).toBe(false);
    await knapp('Rätta');
    expect(el.querySelector('.feedback')!.textContent).toContain('Alla M2-rester');
    expect(done()).toBe(true);
  });
});
