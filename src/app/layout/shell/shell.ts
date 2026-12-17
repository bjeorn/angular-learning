import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatRippleModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { CourseService } from '../../core/content/course.service';
import { ProgressService } from '../../core/progress/progress';
import { ThemeToggle } from '../../theme/theme-toggle';
import { ScrollReset } from '../scroll-reset/scroll-reset';

/**
 * Appens ram: verktygsrad med versionsväljare, sidonavigering med kapitel och lektioner, och
 * innehållsytan. På smala skärmar blir sidonavigeringen en utfällbar meny (mode "over").
 *
 * Kapitlen är grupper som kan fällas ut. Kapitlet man befinner sig i fälls ut automatiskt.
 */
@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatProgressBarModule,
    MatRippleModule,
    MatSidenavModule,
    MatToolbarModule,
    MatTooltipModule,
    ThemeToggle,
    ScrollReset,
  ],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  protected readonly course = inject(CourseService);
  protected readonly progress = inject(ProgressService);

  protected readonly isHandset = toSignal(
    inject(BreakpointObserver)
      .observe([Breakpoints.XSmall, Breakpoints.Small])
      .pipe(map((state) => state.matches)),
    { initialValue: false },
  );

  protected readonly sidenavMode = computed(() => (this.isHandset() ? 'over' : 'side'));

  /**
   * Utfällda kapitel. Användaren styr själv, men när man går in i ett nytt kapitel fälls det ut
   * (linkedSignal räknar om när källan, det aktuella kapitlet, ändras).
   */
  protected readonly expanded = linkedSignal<string | undefined, ReadonlySet<string>>({
    source: () => this.course.location().chapterId,
    computation: (chapterId, previous) => {
      const next = new Set(previous?.value);
      if (chapterId) next.add(chapterId);
      return next;
    },
  });

  protected toggle(chapterId: string): void {
    this.expanded.update((current) => {
      const next = new Set(current);
      if (!next.delete(chapterId)) next.add(chapterId);
      return next;
    });
  }

  protected closeOnHandset(sidenav: MatSidenav): void {
    if (this.isHandset()) void sidenav.close();
  }
}
