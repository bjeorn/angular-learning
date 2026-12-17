import { Clipboard } from '@angular/cdk/clipboard';
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CodeExampleSection as CodeExample, CodeFile } from '../../../core/models/lesson.model';

/** Ett kodexempel med en flik per fil, kopieringsknapp och radförklaringar. */
@Component({
  selector: 'app-code-example-section',
  imports: [NgTemplateOutlet, MatButtonModule, MatIconModule, MatTabsModule, MatTooltipModule],
  templateUrl: './code-example-section.html',
  styleUrl: './code-example-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeExampleSection {
  readonly section = input.required<CodeExample>();

  private readonly clipboard = inject(Clipboard);
  private readonly snackBar = inject(MatSnackBar);

  protected copy(file: CodeFile): void {
    const ok = this.clipboard.copy(file.code);
    this.snackBar.open(ok ? `${file.name} kopierad` : 'Kunde inte kopiera', undefined, {
      duration: 2000,
    });
  }
}
