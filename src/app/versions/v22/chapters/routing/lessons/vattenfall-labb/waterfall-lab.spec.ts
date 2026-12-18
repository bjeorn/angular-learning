import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { timeline, WaterfallLab } from './waterfall-lab';

const EXERCISE = 'v22/routing/guards-och-data/vattenfall';

describe('timeline', () => {
  it('lägger resolvers efter varandra', () => {
    const { levels, activation } = timeline('resolve', new Set(['Barn']));
    expect(levels.map((l) => [l.start, l.end])).toEqual([
      [0, 200],
      [200, 500],
      [500, 700],
    ]);
    expect(activation).toBe(700);
  });

  it('startar resources samtidigt och väntar på den långsammaste', () => {
    expect(timeline('resources', new Set()).activation).toBe(300);
  });

  it('väntar inte på nonBlocking', () => {
    expect(timeline('resources', new Set(['Barn'])).activation).toBe(200);
    expect(timeline('resources', new Set(['Förälder', 'Barn', 'Barnbarn'])).activation).toBe(0);
  });
});

describe('WaterfallLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(WaterfallLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const status = () => el.querySelector('.status strong')!.textContent!.trim();
    const inputs = () => Array.from(el.querySelectorAll('.input code')).map((c) => c.textContent);
    const choose = async (label: string) => {
      Array.from(el.querySelectorAll<HTMLButtonElement>('mat-button-toggle button'))
        .find((b) => b.textContent?.includes(label))!
        .click();
      await fixture.whenStable();
    };
    const check = async (row: number) => {
      el.querySelectorAll<HTMLInputElement>('mat-checkbox input')[row].click();
      await fixture.whenStable();
    };
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, status, inputs, choose, check, done };
  }

  it('börjar med resolvers och 700 ms', async () => {
    const { status, done } = await setup();
    expect(status()).toBe('700 ms');
    expect(done()).toBe(false);
  });

  it('ger 300 ms med resources men når inte målet', async () => {
    const { status, choose, done } = await setup();
    await choose('resources');
    expect(status()).toBe('300 ms');
    expect(done()).toBe(false);
  });

  it('blir klar när Barn är nonBlocking', async () => {
    const { el, status, inputs, choose, check, done } = await setup();
    await choose('resources');
    await check(1);
    expect(status()).toBe('200 ms');
    expect(inputs()).toEqual(['Projekt', 'Resource<Uppgifter>', 'Uppgift']);
    expect(done()).toBe(true);
    expect(el.querySelector('.goal')).not.toBeNull();
  });

  it('kräver minsta uppsättning: alla tre nonBlocking når inte målet', async () => {
    const { el, status, choose, check, done } = await setup();
    await choose('resources');
    await check(0);
    await check(1);
    await check(2);
    expect(status()).toBe('0 ms');
    expect(done()).toBe(false);
    expect(el.querySelector('.goal')).toBeNull();
    expect(el.querySelector('.hint')!.textContent).toContain('Förälder och Barnbarn');
  });

  it('ger kryssrutorna unika namn', async () => {
    const { el } = await setup();
    const labels = Array.from(el.querySelectorAll('mat-checkbox input')).map((i) =>
      i.getAttribute('aria-label'),
    );
    expect(labels).toEqual([
      'nonBlocking för Förälder',
      'nonBlocking för Barn',
      'nonBlocking för Barnbarn',
    ]);
  });
});
