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
    const status = () => el.querySelector('[role="status"]');
    const buttonLabels = () =>
      cards().map((c) => c.querySelector('button')!.getAttribute('aria-label'));
    return { ids, counts, choose, increment, done, status, buttonLabels };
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

  it('har en statusregion från början som bara får text när målet nås', async () => {
    const { choose, increment, status } = await setup();
    expect(status()).not.toBeNull();
    expect(status()!.textContent!.trim()).toBe('');
    await choose('Varje panel');
    await increment(0);
    expect(status()!.textContent).toContain('Korten i samma panel delar instans');
  });

  it('ger varje +1-knapp ett namn med panel och kort i alla lägen', async () => {
    const { choose, buttonLabels } = await setup();
    const expected = [
      '+1, panel A kort 1',
      '+1, panel A kort 2',
      '+1, panel B kort 1',
      '+1, panel B kort 2',
    ];
    expect(buttonLabels()).toEqual(expected);
    await choose('Varje panel');
    expect(buttonLabels()).toEqual(expected);
    await choose('Varje kort');
    expect(buttonLabels()).toEqual(expected);
  });
});
