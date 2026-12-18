import { DOCUMENT } from '@angular/common';
import { afterEveryRender, Directive, ElementRef, inject } from '@angular/core';
import { findTerm } from '../../core/content/glossary';

let nextId = 0;

/**
 * Gör `<dfn>` i lektionstext till termer med den engelska termen i en tooltip.
 *
 * Lektionstexten renderas via `[innerHTML]`, så termerna kan inte vara komponenter. I stället
 * letar direktivet upp `<dfn>` under sitt element efter varje rendering och lägger till det
 * som saneringen tar bort eller som inte går att skriva i texten:
 * - `tabindex="0"`, så att termen går att nå med tangentbord och pekskärm (tryck ger fokus),
 * - ett tooltip-element med `role="tooltip"` som termen pekar på med `aria-describedby`,
 * - Escape döljer tooltipen tills fokus eller muspekaren lämnar termen (WCAG 1.4.13).
 *
 * Utseendet ligger i `styles.scss` (`dfn.term`, `.term-tip`).
 */
@Directive({ selector: '[appTerms]' })
export class TermsDirective {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document = inject(DOCUMENT);

  constructor() {
    afterEveryRender({ write: () => this.enhanceAll() });
  }

  private enhanceAll(): void {
    for (const dfn of this.host.nativeElement.querySelectorAll<HTMLElement>('dfn:not(.term)')) {
      enhanceTerm(dfn, this.document);
    }
  }
}

/** Gör ett `<dfn>`-element till en term. Exporteras för testerna. */
export function enhanceTerm(dfn: HTMLElement, document: Document): void {
  const key = dfn.getAttribute('title') ?? dfn.textContent ?? '';
  const entry = findTerm(key);
  dfn.classList.add('term');
  // Webbläsarens egen title-tooltip syns bara med mus, så den ersätts.
  dfn.removeAttribute('title');
  if (!entry || entry.keptInEnglish) return;

  const tip = document.createElement('span');
  tip.id = `term-tip-${++nextId}`;
  tip.className = 'term-tip';
  tip.setAttribute('role', 'tooltip');
  // Dold för skärmläsarens läsläge; den läses i stället upp som beskrivning av termen.
  tip.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  label.className = 'term-tip-label';
  label.textContent = 'Engelska: ';
  const english = document.createElement('span');
  english.lang = 'en';
  english.textContent = entry.en;
  tip.append(label, english);

  dfn.append(tip);
  dfn.tabIndex = 0;
  dfn.setAttribute('aria-describedby', tip.id);
  dfn.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') dfn.classList.add('tip-dismissed');
  });
  const reset = () => dfn.classList.remove('tip-dismissed');
  dfn.addEventListener('blur', reset);
  dfn.addEventListener('mouseleave', reset);
}
