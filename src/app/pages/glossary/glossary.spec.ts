import { TestBed } from '@angular/core/testing';
import { GLOSSARY } from '../../core/content/glossary';
import { Glossary } from './glossary';

describe('Glossary', () => {
  it('visar alla termer och filtrerar på svenska och engelska', async () => {
    const fixture = TestBed.createComponent(Glossary);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.entry').length).toBe(GLOSSARY.length);

    const input = el.querySelector('input')!;
    input.value = 'change detection';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(el.querySelectorAll('.entry').length).toBe(1);
    expect(el.querySelector('dt')?.textContent).toContain('ändringsdetektering');
  });

  it('har unika svenska termer', () => {
    const keys = GLOSSARY.map((e) => e.sv.toLowerCase());
    expect(new Set(keys).size).toBe(keys.length);
  });
});
