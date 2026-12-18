import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { ProviderLab } from './provider-lab';

const EXERCISE = 'v22/dependency-injection/providers/alias-och-multi';

describe('ProviderLab', () => {
  async function setup() {
    const fixture = TestBed.createComponent(ProviderLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const result = (expression: string) =>
      Array.from(el.querySelectorAll('tbody tr'))
        .find((row) => row.querySelector('th')!.textContent!.includes(expression))!
        .querySelector('td')!
        .textContent!.trim();
    const strategy = async (label: string) => {
      Array.from(el.querySelectorAll<HTMLButtonElement>('mat-button-toggle button'))
        .find((b) => b.textContent?.trim() === label)!
        .click();
      await fixture.whenStable();
    };
    const multi = async (index: number) => {
      el.querySelectorAll<HTMLInputElement>('mat-checkbox input')[index].click();
      await fixture.whenStable();
    };
    const click = async (label: string) => {
      Array.from(el.querySelectorAll('button'))
        .find((b) => b.textContent?.includes(label))!
        .click();
      await fixture.whenStable();
    };
    const status = () => el.querySelector('[role="status"]')!;
    const code = () => el.querySelector('pre')!.textContent!;
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);
    return { result, strategy, multi, click, status, code, done };
  }

  it('ger en ny instans med useClass, useFactory och useValue', async () => {
    const { result, strategy } = await setup();
    expect(result('inject(AuditLogger)')).toContain('en annan instans');
    await strategy('useFactory');
    expect(result('inject(AuditLogger)')).toContain('en annan instans');
    await strategy('useValue');
    expect(result('inject(AuditLogger)')).toContain('en annan instans');
  });

  it('ger samma instans med useExisting', async () => {
    const { result, strategy, code } = await setup();
    await strategy('useExisting');
    expect(code()).toContain('useExisting: ConsoleLogger');
    expect(result('inject(AuditLogger)')).toBe('ConsoleLogger #1 (samma instans)');
    expect(result('inject(ConsoleLogger)')).toBe('ConsoleLogger #1');
  });

  it('låter den sista vinna utan multi och ger en array med multi', async () => {
    const { result, multi } = await setup();
    expect(result('inject(SEARCH_SOURCES)')).toBe('HelpArticleSearch');
    await multi(0);
    expect(result('inject(SEARCH_SOURCES)')).toContain('Cannot mix multi providers');
    await multi(1);
    expect(result('inject(SEARCH_SOURCES)')).toBe('[ProductSearch, HelpArticleSearch]');
  });

  it('markerar övningen klar med useExisting och multi på båda', async () => {
    const { strategy, multi, status, done } = await setup();
    expect(status().textContent!.trim()).toBe('');
    await multi(0);
    await multi(1);
    expect(done()).toBe(false);
    await strategy('useExisting');
    expect(done()).toBe(true);
    expect(status().textContent).toContain('alias');
  });

  it('återställer listan med Börja om', async () => {
    const { strategy, multi, click, code, status } = await setup();
    await strategy('useExisting');
    await multi(0);
    await multi(1);
    await click('Börja om');
    expect(code()).toContain('useClass: ConsoleLogger');
    expect(code()).not.toContain('multi: true');
    expect(status().textContent!.trim()).toBe('');
  });
});
