import { TestBed } from '@angular/core/testing';
import { GLOSSARY } from '../../core/content/glossary';
import { Glossary } from './glossary';

describe('Glossary', () => {
  async function render() {
    const fixture = TestBed.createComponent(Glossary);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('visar alla termer i bokstavsordning på engelska', async () => {
    const { el } = await render();
    const terms = Array.from(el.querySelectorAll('dt [lang="en"]')).map((t) => t.textContent);
    expect(terms.length).toBe(GLOSSARY.length);
    expect(terms).toEqual([...terms].sort((a, b) => a!.localeCompare(b!, 'en')));
  });

  it('söker i termen, det svenska ordet och förklaringen', async () => {
    const { fixture, el } = await render();
    const input = el.querySelector('input')!;
    for (const [query, expected] of [
      ['change detection', 'change detection'],
      ['mall', 'template'],
    ]) {
      input.value = query;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
      const terms = Array.from(el.querySelectorAll('dt [lang="en"]')).map((t) => t.textContent);
      expect(terms).toContain(expected);
    }
  });

  it('har unika termer', () => {
    const keys = GLOSSARY.map((e) => e.term.toLowerCase());
    expect(new Set(keys).size).toBe(keys.length);
  });
});
