import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { CourseService } from '../../core/content/course.service';
import { Chapter } from '../../core/models/lesson.model';
import { ProgressService } from '../../core/progress/progress';

@Component({
  selector: 'app-chapter-overview',
  imports: [RouterLink, MatCardModule, MatChipsModule, MatIconModule, MatProgressBarModule],
  templateUrl: './chapter-overview.html',
  styleUrl: './chapter-overview.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChapterOverview {
  /** Bunden från route-data via `withComponentInputBinding()`. */
  readonly chapter = input.required<Chapter>();

  protected readonly progress = inject(ProgressService);
  protected readonly course = inject(CourseService);
  protected readonly chapterNumber = computed(
    () => this.course.chapters().findIndex((c) => c.id === this.chapter().id) + 1,
  );
  protected readonly summary = computed(() =>
    this.progress.chapterProgress().get(this.chapter().id),
  );
}
