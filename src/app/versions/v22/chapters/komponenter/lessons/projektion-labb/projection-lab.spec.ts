import { TestBed } from '@angular/core/testing';
import { ProjectionLab } from './projection-lab';

describe('ProjectionLab', () => {
  it('skapar barnet i <ng-content> direkt men barnet i <ng-template> först när panelen öppnas', async () => {
    const fixture = TestBed.createComponent(ProjectionLab);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const log = () =>
      Array.from(el.querySelectorAll('.log li')).map((li) => li.textContent!.trim());
    const toggle = async (panel: number) => {
      el.querySelectorAll('section')[panel].querySelector('button')!.click();
      await fixture.whenStable();
    };

    // Barn A skapas trots att panelen är stängd och syns inte.
    expect(log()).toEqual(['Barn A skapades']);
    expect(el.querySelectorAll('app-probe').length).toBe(0);

    const button = (panel: number) =>
      el.querySelectorAll('section')[panel].querySelector('button')!;
    expect(button(0).textContent!.trim()).toBe('Öppna panel A');
    expect(button(1).textContent!.trim()).toBe('Öppna panel B');
    expect(button(0).getAttribute('aria-expanded')).toBe('false');

    await toggle(0);
    expect(button(0).getAttribute('aria-expanded')).toBe('true');
    expect(button(0).textContent!.trim()).toBe('Stäng panel A');
    await toggle(0);
    expect(log()).toEqual(['Barn A skapades']);

    await toggle(1);
    expect(log()).toEqual(['Barn A skapades', 'Barn B skapades']);
    await toggle(1);
    expect(log()).toEqual(['Barn A skapades', 'Barn B skapades', 'Barn B förstördes']);
  });
});
