import { TestBed } from '@angular/core/testing';
import { ProgressService } from '../../../../../../core/progress/progress';
import { LifecycleLab } from './lifecycle-lab';

const EXERCISE = 'v22/komponenter/livscykel/hela-livet';

describe('LifecycleLab', () => {
  it('loggar livscykeln i ordning och blir klar efter ändring och borttagning', async () => {
    const fixture = TestBed.createComponent(LifecycleLab);
    fixture.componentRef.setInput('exerciseId', EXERCISE);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const hooks = () => Array.from(el.querySelectorAll('.log li code')).map((c) => c.textContent);
    const click = async (label: string) => {
      Array.from(el.querySelectorAll('button'))
        .find((b) => b.textContent?.includes(label))!
        .click();
      await fixture.whenStable();
    };
    const done = () => TestBed.inject(ProgressService).completedExercises().has(EXERCISE);

    await click('Visa barnet');
    expect(hooks()).toEqual([
      'constructor',
      'ngOnChanges',
      'ngOnInit',
      'ngAfterContentInit',
      'ngAfterViewInit',
      'afterNextRender',
    ]);

    await click('Rensa loggen');
    await click('Ändra input');
    expect(hooks()).toEqual(['ngOnChanges']);
    expect(el.querySelector('.log .detail')?.textContent).toContain('Äpple → Banan');
    expect(done()).toBe(false);

    await click('Ta bort barnet');
    expect(hooks()).toEqual(['ngOnChanges', 'ngOnDestroy']);
    expect(done()).toBe(true);
  });

  it('börjar om på första titeln och behåller målet när loggen rensas', async () => {
    const fixture = TestBed.createComponent(LifecycleLab);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const click = async (label: string) => {
      Array.from(el.querySelectorAll('button'))
        .find((b) => b.textContent?.includes(label))!
        .click();
      await fixture.whenStable();
    };

    await click('Visa barnet');
    await click('Ändra input');
    await click('Ta bort barnet');
    expect(el.querySelector('.goal')).not.toBeNull();

    await click('Rensa loggen');
    expect(el.querySelector('.goal')).not.toBeNull();

    await click('Visa barnet');
    await click('Rensa loggen');
    await click('Ändra input');
    expect(el.querySelector('.log .detail')?.textContent).toContain('Äpple → Banan');
  });
});
