import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { antalRatt, byggKod } from './line-migration-lab';
import {
  ComponentScssExercise,
  KORT,
  TEMAFIL,
  ThemeFileExercise,
} from './line-migration-exercises';

describe('byggKod', () => {
  it('visar M2-koden innan något är valt', () => {
    const kod = byggKod(TEMAFIL, []);
    expect(kod).toContain('mat.m2-define-light-theme');
    expect(kod).toContain("@use './theme-colors' as brand;");
  });

  it('ger en M3-temafil utan M2-rester när alla val är rätt', () => {
    const kod = byggKod(
      TEMAFIL,
      TEMAFIL.rader.map((r) => r.ratt),
    );
    expect(kod).not.toMatch(/m2-|mat\.core|all-component|\$theme/);
    expect(kod).toContain('@include mat.theme((');
    expect(kod).toContain('.dark-theme { color-scheme: dark; }');
  });

  it('ger en komponentfil med systemvariabler när alla val är rätt', () => {
    const kod = byggKod(
      KORT,
      KORT.rader.map((r) => r.ratt),
    );
    expect(kod).not.toMatch(/m2-|map\.get|@mixin/);
    expect(kod.startsWith("@use '@angular/material' as mat;\n:host {")).toBe(true);
    expect(kod.trimEnd().endsWith('}')).toBe(true);
  });

  it('har exakt ett rätt alternativ per rad bland alternativen', () => {
    for (const uppgift of [TEMAFIL, KORT]) {
      for (const rad of uppgift.rader) {
        expect(rad.alternativ.map((a) => a.id)).toContain(rad.ratt);
        expect(new Set(rad.alternativ.map((a) => a.id)).size).toBe(rad.alternativ.length);
      }
      expect(antalRatt(uppgift, [])).toBe(0);
    }
  });
});

describe('LineMigrationLab via övningsomslagen', () => {
  const fall: [string, Type<{ exerciseId: unknown }>, typeof TEMAFIL, string][] = [
    ['temafil', ThemeFileExercise, TEMAFIL, 'v22/m2-till-m3/migrera-temat/temafil'],
    ['kort', ComponentScssExercise, KORT, 'v22/m2-till-m3/egna-komponenter/kort-scss'],
  ];
  for (const [namn, omslag, uppgift, id] of fall) {
    it(`blir klar när alla rader i ${namn} är rätt`, async () => {
      const fixture = TestBed.createComponent(omslag);
      fixture.componentRef.setInput('exerciseId', id);
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;
      const done = () => TestBed.inject(ProgressService).completedExercises().has(id);
      const groups = el.querySelectorAll('mat-radio-group');
      expect(groups.length).toBe(uppgift.rader.length);

      for (const [i, rad] of uppgift.rader.entries()) {
        const index = rad.alternativ.findIndex((a) => a.id === rad.ratt);
        groups[i].querySelectorAll<HTMLInputElement>('input')[index].click();
        await fixture.whenStable();
        expect(done()).toBe(i === uppgift.rader.length - 1);
      }
      expect(el.querySelector('.feedback')!.textContent).toContain(uppgift.klar.slice(0, 20));
    });
  }

  it('säger till vid fel val och börjar om', async () => {
    const fixture = TestBed.createComponent(ThemeFileExercise);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.why')).toBeNull();
    el.querySelector('mat-radio-group')!.querySelectorAll<HTMLInputElement>('input')[0].click();
    await fixture.whenStable();
    expect(el.querySelector('.why.wrong')).not.toBeNull();
    const knapp = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent!.includes('Börja om'),
    )!;
    knapp.click();
    await fixture.whenStable();
    expect(el.querySelector('.why')).toBeNull();
  });
});
