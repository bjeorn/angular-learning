import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { InjectorLab } from './injector-lab';

const EXERCISE = 'v22/dependency-injection/injektorhierarkin/tva-och-tva';

describe('InjectorLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(InjectorLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const cards = () => Array.from(el.querySelectorAll('app-counter-card'));
    const ids = () => cards().map((c) => c.querySelector('.instance')!.textContent!.trim());
    const counts = () => cards().map((c) => c.querySelector('.count')!.textContent!.trim());
    const choose = async (label: string) => {
      Array.from(el.querySelectorAll<HTMLButtonElement>('mat-button-toggle button'))
        .find((b) => b.textContent?.includes(label))!
        .click();
      await fixture.whenStable();
    };
    const increment = async (card: number) => {
      cards()[card].querySelector('button')!.click();
      await fixture.whenStable();
    };
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { ids, counts, choose, increment, done };
  }

  it('låter alla kort dela laborationens instans', async () => {
    const { ids, counts, increment, done } = await setup();
    expect(new Set(ids()).size).toBe(1);
    await increment(0);
    expect(counts()).toEqual(['1', '1', '1', '1']);
    expect(done()).toBe(false);
  });

  it('ger en instans per panel, även för projicerade kort, och blir då klar', async () => {
    const { ids, counts, choose, increment, done } = await setup();
    await choose('Varje panel');
    const [a1, a2, b1, b2] = ids();
    expect(a1).toBe(a2);
    expect(b1).toBe(b2);
    expect(a1).not.toBe(b1);
    await increment(0);
    expect(counts()).toEqual(['1', '1', '0', '0']);
    expect(done()).toBe(true);
  });

  it('ger varje kort en egen instans', async () => {
    const { ids, choose } = await setup();
    await choose('Varje kort');
    expect(new Set(ids()).size).toBe(4);
  });
});
