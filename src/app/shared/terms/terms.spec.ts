import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TermsDirective } from './terms';

@Component({
  imports: [TermsDirective],
  template: `<div appTerms [innerHTML]="html"></div>`,
})
class Host {
  html =
    'Med <dfn>ändringsdetektering</dfn>, <dfn title="injektor">injektorn</dfn>, ' +
    'en <dfn>guard</dfn> och <dfn>okänd term</dfn>.';
}

describe('TermsDirective', () => {
  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('visar den engelska termen i en tooltip som termen beskrivs av', async () => {
    const el = await render();
    const dfn = el.querySelectorAll('dfn')[0] as HTMLElement;
    const tip = el.querySelector(`#${dfn.getAttribute('aria-describedby')}`)!;
    expect(dfn.classList).toContain('term');
    expect(dfn.tabIndex).toBe(0);
    expect(tip.getAttribute('role')).toBe('tooltip');
    expect(tip.textContent).toBe('Engelska: change detection');
    expect(tip.querySelector('[lang="en"]')?.textContent).toBe('change detection');
  });

  it('slår upp böjda former via title och tar bort title', async () => {
    const dfn = (await render()).querySelectorAll('dfn')[1] as HTMLElement;
    expect(dfn.hasAttribute('title')).toBe(false);
    expect(dfn.querySelector('[lang="en"]')?.textContent).toBe('injector');
  });

  it('ger ingen tooltip för engelska begrepp eller okända termer', async () => {
    const [, , guard, unknown] = Array.from((await render()).querySelectorAll('dfn'));
    expect(guard.querySelector('.term-tip')).toBeNull();
    expect(unknown.querySelector('.term-tip')).toBeNull();
    expect(guard.hasAttribute('tabindex')).toBe(false);
  });

  it('döljer tooltipen med Escape tills fokus lämnar termen', async () => {
    const dfn = (await render()).querySelector('dfn') as HTMLElement;
    dfn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(dfn.classList).toContain('tip-dismissed');
    dfn.dispatchEvent(new FocusEvent('blur'));
    expect(dfn.classList).not.toContain('tip-dismissed');
  });
});
