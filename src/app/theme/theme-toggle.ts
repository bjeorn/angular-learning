import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { ThemeService } from './theme.service';

/** Knapp som växlar mellan systemläge, ljust och mörkt läge. */
@Component({
  selector: 'app-theme-toggle',
  imports: [MatIconButton, MatIcon, MatTooltip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      matIconButton
      type="button"
      (click)="theme.cycle()"
      [matTooltip]="theme.label()"
      [attr.aria-label]="'Byt färgläge. Nu: ' + theme.label()"
    >
      <mat-icon>{{ theme.icon() }}</mat-icon>
    </button>
  `,
})
export class ThemeToggle {
  protected readonly theme = inject(ThemeService);
}
