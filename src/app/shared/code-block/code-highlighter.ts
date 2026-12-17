import { Injectable } from '@angular/core';
import type { HighlighterCore, ThemedToken } from 'shiki/core';
import { CodeLanguage } from '../../core/models/lesson.model';

/** En rad med färgade bitar. `style` innehåller `--shiki-light` och `--shiki-dark`. */
export type HighlightedLine = readonly HighlightedToken[];

export interface HighlightedToken {
  readonly content: string;
  readonly style: Readonly<Record<string, string>>;
}

/**
 * TypeScript visas med Angular-grammatiken, så att inline-mallar och -stilar i
 * `@Component({ template: ... })` också färgas.
 */
const GRAMMARS: Record<CodeLanguage, { id: string; load: () => Promise<unknown> }> = {
  typescript: { id: 'angular-ts', load: () => import('shiki/langs/angular-ts.mjs') },
  html: { id: 'angular-html', load: () => import('shiki/langs/angular-html.mjs') },
  scss: { id: 'scss', load: () => import('shiki/langs/scss.mjs') },
  css: { id: 'css', load: () => import('shiki/langs/css.mjs') },
  json: { id: 'json', load: () => import('shiki/langs/json.mjs') },
  bash: { id: 'bash', load: () => import('shiki/langs/bash.mjs') },
};

/**
 * Syntaxfärgning med Shiki (samma TextMate-grammatiker som VS Code).
 *
 * Allt laddas lat första gången något ska färgas, så Shiki hamnar i egna chunks och
 * påverkar inte startpaketet. Varje token får färger för både ljust och mörkt tema som
 * CSS-variabler; `light-dark()` i kodblocket väljer rätt utifrån `color-scheme`.
 */
@Injectable({ providedIn: 'root' })
export class CodeHighlighter {
  private highlighter?: Promise<HighlighterCore>;
  private readonly loadedLanguages = new Map<CodeLanguage, Promise<void>>();

  async highlight(code: string, language: CodeLanguage): Promise<HighlightedLine[]> {
    const highlighter = await this.getHighlighter();
    await this.loadLanguage(highlighter, language);
    const lines = highlighter.codeToTokens(code, {
      lang: GRAMMARS[language].id,
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    }).tokens;
    return lines.map((line) => line.map(toToken));
  }

  private getHighlighter(): Promise<HighlighterCore> {
    this.highlighter ??= Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
      import('shiki/themes/github-light.mjs'),
      import('shiki/themes/github-dark.mjs'),
    ]).then(([{ createHighlighterCore }, { createJavaScriptRegexEngine }, light, dark]) =>
      createHighlighterCore({
        themes: [light.default, dark.default],
        langs: [],
        engine: createJavaScriptRegexEngine(),
      }),
    );
    return this.highlighter;
  }

  private loadLanguage(highlighter: HighlighterCore, language: CodeLanguage): Promise<void> {
    let loaded = this.loadedLanguages.get(language);
    if (!loaded) {
      loaded = GRAMMARS[language]
        .load()
        .then((module) => highlighter.loadLanguage((module as { default: never }).default));
      this.loadedLanguages.set(language, loaded);
    }
    return loaded;
  }
}

function toToken(token: ThemedToken): HighlightedToken {
  return { content: token.content, style: (token.htmlStyle ?? {}) as Record<string, string> };
}
