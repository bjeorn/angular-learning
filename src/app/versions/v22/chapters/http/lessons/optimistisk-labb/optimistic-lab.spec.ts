import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { LOAD_MS, OptimisticLab, SAVE_MS } from './optimistic-lab';

const EXERCISE = 'v22/http/spara-och-fel/rulla-tillbaka';

describe('OptimisticLab', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }));
  afterEach(() => vi.useRealTimers());

  async function setup() {
    const fixture = TestBed.createComponent(OptimisticLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const settle = async (ms = 0) => {
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
      await vi.advanceTimersByTimeAsync(0);
      fixture.detectChanges();
    };
    const boxes = () => Array.from(el.querySelectorAll<HTMLInputElement>('.tasks input'));
    const checked = () => boxes().map((b) => b.checked);
    const disabled = () => boxes().map((b) => b.disabled);
    const click = async (i: number) => {
      boxes()[i].click();
      await settle();
    };
    const optimistic = async () => {
      el.querySelectorAll<HTMLButtonElement>('mat-button-toggle button')[1].click();
      await settle();
    };
    const failServer = async () => {
      el.querySelector<HTMLButtonElement>('mat-slide-toggle button')!.click();
      await settle();
    };
    const status = () => el.querySelector('.status strong')!.textContent!.trim();
    const error = () => el.querySelector('.error')?.textContent?.trim() ?? null;
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    await settle(LOAD_MS);
    return { settle, checked, disabled, click, optimistic, failServer, status, error, done };
  }

  it('väntar på servern och hämtar om listan', async () => {
    const { settle, checked, disabled, click, status } = await setup();
    expect(checked()).toEqual([true, false, false]);
    await click(1);
    expect(checked()).toEqual([true, false, false]);
    await settle(SAVE_MS);
    expect(status()).toBe('reloading');
    expect(disabled()).toEqual([true, true, true]);
    await settle(LOAD_MS);
    expect(status()).toBe('resolved');
    expect(checked()).toEqual([true, true, false]);
  });

  it('visar ändringen direkt när den är optimistisk', async () => {
    const { settle, checked, click, optimistic, status, done } = await setup();
    await optimistic();
    await click(2);
    expect(checked()).toEqual([true, false, true]);
    expect(status()).toBe('local');
    await settle(SAVE_MS);
    expect(checked()).toEqual([true, false, true]);
    expect(done()).toBe(false);
  });

  it('rullar tillbaka vid serverfel och blir klar', async () => {
    const { settle, checked, click, optimistic, failServer, error, done } = await setup();
    await optimistic();
    await failServer();
    await click(0);
    expect(checked()).toEqual([false, false, false]);
    await settle(SAVE_MS);
    expect(checked()).toEqual([true, false, false]);
    expect(error()).toContain('Läs om resource()');
    expect(done()).toBe(true);
  });
});
