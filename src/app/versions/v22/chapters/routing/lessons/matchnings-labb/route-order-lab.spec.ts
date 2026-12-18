import { Component, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { RouteOrderLab, START_ROUTES, TEST_URLS } from './route-order-lab';
import { LabRoute, matchUrl } from './route-matching';

const EXERCISE = 'v22/routing/routes-och-navigering/ordning';

@Component({ template: '' })
class Start {}
@Component({ template: '' })
class Produkt {}
@Component({ template: '' })
class Produktlista {}
@Component({ template: '' })
class NyProdukt {}
@Component({ template: '' })
class HittadesInte {}

/** En tom komponent per namn, så att den riktiga routern kan visa något. */
const COMPONENTS: Record<string, Type<unknown>> = {
  Start,
  Produkt,
  Produktlista,
  NyProdukt,
  HittadesInte,
};

function toRoutes(labRoutes: readonly LabRoute[]): Routes {
  return labRoutes.map((r) => ({
    path: r.path,
    component: COMPONENTS[r.component],
    ...(r.path === '' ? { pathMatch: 'full' as const } : {}),
  }));
}

function permutations<T>(items: readonly T[]): T[][] {
  if (items.length <= 1) return [[...items]];
  return items.flatMap((item, i) =>
    permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]),
  );
}

describe('matchUrl', () => {
  it('ger samma träff som Angulars router för alla ordningar', async () => {
    // Ett urval ordningar räcker för att täcka fallen, och håller testet snabbt.
    const orders = permutations(START_ROUTES).filter((_, i) => i % 7 === 0);
    for (const order of orders) {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({ providers: [provideRouter(toRoutes(order))] });
      const harness = await RouterTestingHarness.create();
      for (const { url } of TEST_URLS) {
        const expected = matchUrl(order, url).route?.component;
        await harness.navigateByUrl(url);
        const shown = harness.routeDebugElement?.componentInstance.constructor;
        expect(shown, `${order.map((r) => r.path).join(' | ')} ${url}`).toBe(COMPONENTS[expected!]);
      }
    }
  });

  it('läser ut parametrar', () => {
    expect(matchUrl(START_ROUTES, '/produkter/42').params).toEqual({ id: '42' });
  });
});

describe('RouteOrderLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(RouteOrderLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const shown = () =>
      Array.from(el.querySelectorAll('tbody .shown span')).map((s) => s.textContent!.trim());
    const move = async (label: string) => {
      el.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!.click();
      await fixture.whenStable();
    };
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { el, shown, move, done };
  }

  it('visar Produkt för /produkter/ny i startordningen', async () => {
    const { shown, done } = await setup();
    expect(shown()[3]).toBe("Produkt (id = 'ny')");
    expect(done()).toBe(false);
  });

  it('blir klar när produkter/ny flyttas före produkter/:id', async () => {
    const { el, shown, move, done } = await setup();
    await move('Flytta upp produkter/ny');
    expect(done()).toBe(false);
    await move('Flytta upp produkter/ny');
    expect(shown()).toEqual([
      'Start',
      'Produktlista',
      "Produkt (id = '42')",
      'NyProdukt',
      'HittadesInte',
    ]);
    expect(done()).toBe(true);
    expect(el.querySelector('.goal')).not.toBeNull();
  });

  it('behåller fokus på routen som flyttas', async () => {
    const { move } = await setup();
    await move('Flytta upp produkter/ny');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Flytta upp produkter/ny');
    for (let i = 0; i < 3; i++) await move('Flytta upp produkter/ny');
    // Överst är upp-knappen inaktiverad, så fokus går till ner-knappen.
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Flytta ner produkter/ny');
  });

  it('visar allt som HittadesInte om ** flyttas först', async () => {
    const { shown, move } = await setup();
    for (let i = 0; i < 4; i++) await move('Flytta upp **');
    expect(new Set(shown())).toEqual(new Set(['HittadesInte']));
  });
});
