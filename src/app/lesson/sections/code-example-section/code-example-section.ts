import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import {
  CodeExampleSection as CodeExample,
  CodeFile,
  CodeNote,
} from '../../../core/models/lesson.model';
import { CodeBlock } from '../../../shared/code-block/code-block';

/** Ett kodexempel med en flik per fil, kopieringsknapp och radförklaringar. */
@Component({
  selector: 'app-code-example-section',
  imports: [NgTemplateOutlet, MatTabsModule, CodeBlock],
  templateUrl: './code-example-section.html',
  styleUrl: './code-example-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeExampleSection {
  readonly section = input.required<CodeExample>();

  /** Radförklaringen som muspekaren står på. Dess rader lyfts fram i koden. */
  protected readonly activeNote = signal<CodeNote | null>(null);

  /**
   * Raderna som förklaras i `notes` markeras i koden. En förklaring utan `file` gäller
   * den första filen.
   */
  protected markedLines(file: CodeFile): string[] {
    return (this.section().notes ?? [])
      .filter((note) => this.belongsTo(note, file))
      .map((note) => note.lines);
  }

  protected activeLines(file: CodeFile): string[] {
    const note = this.activeNote();
    return note && this.belongsTo(note, file) ? [note.lines] : [];
  }

  private belongsTo(note: CodeNote, file: CodeFile): boolean {
    return (note.file ?? this.section().files[0]?.name) === file.name;
  }
}
