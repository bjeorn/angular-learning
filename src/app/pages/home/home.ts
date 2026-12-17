import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { CourseService } from '../../core/content/course.service';
import { ProgressService } from '../../core/progress/progress';

/** Startsidan för en kursversion, `/<version>`. */
@Component({
  selector: 'app-home',
  imports: [RouterLink, MatCardModule, MatIconModule],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  protected readonly course = inject(CourseService);
  protected readonly version = this.course.version;
  protected readonly progress = inject(ProgressService);
}
