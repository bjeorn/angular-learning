import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { kontrollera, START, TestOrderLab } from './test-order-lab';

const EXERCISE = 'v22/testning/vitest-och-testbed/ordna-testet';
const RATT = ['konfig', 'skapa', 'input', 'stabil1', 'hamta', 'skriv', 'stabil2', 'kontroll'];

describe('kontrollera', () => {
  it('godkänner en fungerande ordning', () => {
    expect(kontrollera(RATT)).toBeNull();
    // De två whenStable()-raderna är utbytbara.
    expect(
      kontrollera(['konfig', 'skapa', 'input', 'stabil2', 'hamta', 'skriv', 'stabil1', 'kontroll']),
    ).toBeNull();
  });

  it('hittar det första felet', () => {
    expect(kontrollera(START)).toContain('TestBed konfigureras efter');
    expect(
      kontrollera(['konfig', 'skapa', 'stabil1', 'input', 'hamta', 'skriv', 'stabil2', 'kontroll']),
    ).toContain('obligatoriska input');
    expect(
      kontrollera(['konfig', 'skapa', 'input', 'stabil1', 'hamta', 'skriv', 'kontroll', 'stabil2']),
    ).toContain('Ingen whenStable()');
    expect(
      kontrollera(['konfig', 'skapa', 'input', 'hamta', 'stabil1', 'skriv', 'stabil2', 'kontroll']),
    ).toContain('@if');
  });
});

describe('TestOrderLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(TestOrderLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const rows = () => Array.from(el.querySelectorAll('.rows li code')).map((c) => c.textContent);
    const move = async (from: number, dir: 'upp' | 'ned') => {
      el.querySelector<HTMLButtonElement>(
        `button[aria-label^="Flytta rad ${from + 1} ${dir}:"]`,
      )!.click();
      await fixture.whenStable();
    };
    const run = async () => {
      Array.from(el.querySelectorAll<HTMLButtonElement>('button'))
        .find((b) => b.textContent!.includes('Kör testet'))!
        .click();
      await fixture.whenStable();
      return el.querySelector('.result')!.textContent!.trim();
    };
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, rows, move, run, done };
  }

  it('flyttar rader och blir klar med rätt ordning', async () => {
    const { rows, move, run, done } = await setup();
    expect(await run()).toContain('går inte igenom');
    // START: skapa, kontroll, skriv, konfig, stabil1, hamta, input, stabil2
    const order = () => rows().map((r) => r);
    const target = RATT;
    // Bubbelsortera med knapparna tills ordningen är rätt.
    const ids = [...START];
    let bytt = true;
    while (bytt) {
      bytt = false;
      for (let j = 0; j < ids.length - 1; j++) {
        if (target.indexOf(ids[j]) > target.indexOf(ids[j + 1])) {
          await move(j, 'ned');
          [ids[j], ids[j + 1]] = [ids[j + 1], ids[j]];
          bytt = true;
        }
      }
    }
    expect(order()[0]).toContain('configureTestingModule');
    expect(await run()).toContain('går igenom');
    expect(done()).toBe(true);
  });

  it('har statusregionen i mallen från början', async () => {
    const { el } = await setup();
    const status = el.querySelector('[role="status"]');
    expect(status).not.toBeNull();
    expect(status!.textContent!.trim()).toBe('');
  });

  it('beskriver raden i knapparnas namn och behåller fokus efter flytt', async () => {
    const { el, move } = await setup();
    const forsta = el.querySelector('.rows li code')!.textContent!;
    expect(el.querySelector('.rows li button:last-child')!.getAttribute('aria-label')).toBe(
      `Flytta rad 1 ned: ${forsta}`,
    );

    // Samma knapp på radens nya plats.
    await move(0, 'ned');
    expect(document.activeElement?.getAttribute('aria-label')).toBe(`Flytta rad 2 ned: ${forsta}`);

    // Upp-knappen blir inaktiverad på första raden, så fokus hamnar på ned-knappen.
    await move(1, 'upp');
    expect(document.activeElement?.getAttribute('aria-label')).toBe(`Flytta rad 1 ned: ${forsta}`);
  });
});
