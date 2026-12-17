import { Clipboard } from '@angular/cdk/clipboard';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  resource,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CodeLanguage } from '../../core/models/lesson.model';
import { CodeHighlighter, HighlightedLine } from './code-highlighter';

/**
 * Kodblock med radnummer, syntaxfärgning och kopieringsknapp.
 *
 * Koden visas direkt som oformaterad text och färgas så snart Shiki har laddats, så
 * inget hoppar i layouten. Radnumren ritas med CSS och följer inte med vid kopiering.
 */
@Component({
  selector: 'app-code-block',
  imports: [MatButtonModule, MatIconModule, MatTooltipModule],
  templateUrl: './code-block.html',
  styleUrl: './code-block.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeBlock {
  readonly code = input.required<string>();
  readonly language = input<CodeLanguage>('typescript');
  /** Visas i kopieringsknappens etikett, t.ex. `counter.ts`. */
  readonly name = input<string>();
  /** Rader som ska markeras, i samma format som radförklaringarna: `'3'`, `'3-5'` eller `'3, 7'`. */
  readonly markedLines = input<readonly string[]>([]);
  /** Rader som lyfts fram tydligt just nu, t.ex. medan man pekar på en radförklaring. */
  readonly activeLines = input<readonly string[]>([]);

  private readonly highlighter = inject(CodeHighlighter);
  private readonly clipboard = inject(Clipboard);
  private readonly snackBar = inject(MatSnackBar);

  private readonly source = computed(() => this.code().replace(/\n$/, ''));

  private readonly highlighted = resource({
    params: () => ({ code: this.source(), language: this.language() }),
    loader: ({ params }) => this.highlighter.highlight(params.code, params.language),
  });

  protected readonly lines = computed<readonly HighlightedLine[]>(() =>
    this.highlighted.hasValue()
      ? this.highlighted.value()
      : this.source()
          .split('\n')
          .map((content) => [{ content, style: {} }]),
  );

  protected readonly marked = computed(() => parseLineRanges(this.markedLines()));
  protected readonly active = computed(() => parseLineRanges(this.activeLines()));

  /** Bredd på radnummerkolumnen i tecken. */
  protected readonly gutterWidth = computed(() => `${String(this.lines().length).length}ch`);

  protected readonly copyLabel = computed(() => {
    const name = this.name();
    return name ? `Kopiera ${name}` : 'Kopiera koden';
  });

  protected copy(): void {
    const ok = this.clipboard.copy(this.source());
    const what = this.name() ?? 'Koden';
    this.snackBar.open(ok ? `${what} kopierad` : 'Kunde inte kopiera', undefined, {
      duration: 2000,
    });
  }
}

/** Tolkar `['3-5', '8, 10']` till radnumren 3, 4, 5, 8 och 10. Ogiltiga delar ignoreras. */
export function parseLineRanges(specs: readonly string[]): ReadonlySet<number> {
  const lines = new Set<number>();
  for (const part of specs.flatMap((spec) => spec.split(','))) {
    const match = /^\s*(\d+)\s*(?:[-–]\s*(\d+))?\s*$/.exec(part);
    if (!match) continue;
    const from = Number(match[1]);
    const to = Number(match[2] ?? match[1]);
    for (let line = from; line <= to; line++) lines.add(line);
  }
  return lines;
}
