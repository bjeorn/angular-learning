import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { DEBOUNCE_MS, SearchLab, SERVER_MS } from './search-lab';

const EXERCISE = 'v22/http/resource-och-httpresource/ett-anrop';

describe('SearchLab', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }));
  afterEach(() => vi.useRealTimers());

  async function setup() {
    const fixture = TestBed.createComponent(SearchLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>('input[type=search]')!;
    const settle = async (ms = 0) => {
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
      await vi.advanceTimersByTimeAsync(0);
      fixture.detectChanges();
    };
    const type = async (text: string) => {
      for (let i = 1; i <= text.length; i++) {
        input.value = text.slice(0, i);
        input.dispatchEvent(new Event('input'));
        await settle(20);
      }
    };
    const paste = async (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
      await settle();
    };
    const toggle = async () => {
      el.querySelector<HTMLButtonElement>('mat-slide-toggle button')!.click();
      await settle();
    };
    const log = () => Array.from(el.querySelectorAll('.log li')).map((li) => li.className);
    const hits = () =>
      Array.from(el.querySelectorAll('.hits li')).map((li) => li.textContent!.trim());
    const status = () => el.querySelector('.status strong')!.textContent!.trim();
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { type, paste, toggle, settle, log, hits, status, done };
  }

  it('är idle utan sökord', async () => {
    const { status } = await setup();
    expect(status()).toBe('idle');
  });

  it('startar ett anrop per tangenttryck och avbryter de gamla utan debounce', async () => {
    const { type, settle, log, hits, done } = await setup();
    await type('melon');
    await settle(SERVER_MS);
    expect(log()).toEqual(['avbrutet', 'avbrutet', 'avbrutet', 'avbrutet', 'klart']);
    expect(hits()).toEqual(['melon']);
    expect(done()).toBe(false);
  });

  it('räknar inte ett inklistrat ord utan debounce', async () => {
    const { paste, settle, log, done } = await setup();
    await paste('melon');
    await settle(SERVER_MS);
    expect(log()).toEqual(['klart']);
    expect(done()).toBe(false);
  });

  it('gör ett enda anrop med debounce och blir klar', async () => {
    const { type, toggle, settle, log, hits, status, done } = await setup();
    await toggle();
    await type('melon');
    await settle(DEBOUNCE_MS);
    expect(status()).toBe('loading');
    await settle(SERVER_MS);
    expect(log()).toEqual(['klart']);
    expect(hits()).toEqual(['melon']);
    expect(done()).toBe(true);
  });
});
