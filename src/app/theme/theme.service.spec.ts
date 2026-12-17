import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;
  let root: HTMLElement;

  beforeEach(() => {
    service = TestBed.inject(ThemeService);
    root = TestBed.inject(DOCUMENT).documentElement;
  });

  it('startar i systemläge', () => {
    expect(service.mode()).toBe('system');
    expect(service.icon()).toBe('brightness_auto');
  });

  it('växlar system → ljust → mörkt → system', () => {
    service.cycle();
    expect(service.mode()).toBe('light');
    service.cycle();
    expect(service.mode()).toBe('dark');
    service.cycle();
    expect(service.mode()).toBe('system');
  });

  it('sätter klass på <html> för valt läge', () => {
    service.mode.set('dark');
    TestBed.tick();
    expect(root.classList.contains('theme-dark')).toBe(true);
    expect(root.classList.contains('theme-light')).toBe(false);

    service.mode.set('system');
    TestBed.tick();
    expect(root.classList.contains('theme-dark')).toBe(false);
  });
});
