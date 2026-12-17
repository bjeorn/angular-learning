import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes, withComponentInputBinding())],
    }).compileComponents();
  });

  it('skapar appen', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('visar titeln, temaväxlaren och kapitlen i sidonavigeringen', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('mat-toolbar')?.textContent).toContain('Angular Learning');
    expect(el.querySelector('app-theme-toggle button')).toBeTruthy();
    expect(el.querySelector('mat-sidenav')?.textContent).toContain('Signaler');
  });

  it('skickar / till den aktuella versionen och visar versionen i verktygsraden', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/v22');
    expect(fixture.nativeElement.querySelector('.version-button')?.textContent).toContain(
      'Angular 22',
    );
  });

  it('fäller ut kapitlet man är i och visar lektionerna numrerade under det', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/v22/kapitel/signals');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const lists = el.querySelectorAll('.lesson-list');
    expect(lists.length).toBe(1);
    expect(lists[0].id).toBe('lessons-signals');
    expect(lists[0].textContent).toContain('2.1');

    const toggle = el.querySelector<HTMLButtonElement>('[aria-controls="lessons-signals"]');
    expect(toggle?.getAttribute('aria-expanded')).toBe('true');
    toggle?.click();
    await fixture.whenStable();
    expect(el.querySelector('.lesson-list')).toBeNull();
  });

  it('skickar gamla adresser utan version till den aktuella versionen', async () => {
    await RouterTestingHarness.create('/kapitel/signals/effect');
    expect(TestBed.inject(Router).url).toBe('/v22/kapitel/signals/effect');
  });
});
