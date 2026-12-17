import { computed, inject, Injectable, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { CourseVersion } from '../models/course.model';
import { Chapter } from '../models/lesson.model';
import { COURSE_VERSIONS, defaultVersion } from './versions';

/** Var i kursen användaren befinner sig, utläst ur URL:en `/<version>/kapitel/<kapitel>/<lektion>`. */
export interface CourseLocation {
  readonly version: CourseVersion;
  readonly chapterId?: string;
  readonly lessonId?: string;
}

/**
 * Håller reda på vilken kursversion som visas. Versionen kommer från URL:en, så att en länk
 * alltid pekar på samma version. Utanför en version (t.ex. 404-sidan) gäller standardversionen.
 *
 * Komponenter bygger länkar med `chapterLink()` i stället för att skriva `/v22/...` själva.
 */
@Injectable({ providedIn: 'root' })
export class CourseService {
  readonly versions = inject(COURSE_VERSIONS);
  readonly defaultVersion = defaultVersion(this.versions);

  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  readonly location: Signal<CourseLocation> = computed(() => this.parse(this.url()));
  readonly version = computed(() => this.location().version);
  readonly chapters: Signal<readonly Chapter[]> = computed(() => this.version().chapters);

  /** Länk till versionens startsida, ett kapitel eller en lektion. */
  chapterLink(chapterId?: string, lessonId?: string): string[] {
    const base = ['/', this.version().id];
    if (!chapterId) return base;
    return lessonId ? [...base, 'kapitel', chapterId, lessonId] : [...base, 'kapitel', chapterId];
  }

  private parse(url: string): CourseLocation {
    const segments = this.router.parseUrl(url).root.children['primary']?.segments ?? [];
    const [first, second, chapterId, lessonId] = segments.map((s) => s.path);
    const version = this.versions.find((v) => v.id === first);
    if (!version) return { version: this.defaultVersion };
    return second === 'kapitel' ? { version, chapterId, lessonId } : { version };
  }
}
