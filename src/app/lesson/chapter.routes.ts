import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router, Routes } from '@angular/router';
import { Chapter, Lesson } from '../core/models/lesson.model';

/**
 * Bygger routes för ett kapitel. Filen lazy-laddas via `loadChildren` i `app.routes.ts`,
 * och varje lektions innehåll lazy-laddas i sin tur av resolvern nedan.
 *
 *   /<version>/kapitel/<kapitel>            -> kapitelöversikt
 *   /<version>/kapitel/<kapitel>/<lektion>  -> lektionssida
 */
export function chapterRoutes(versionId: string, chapter: Chapter): Routes {
  const lessonResolver: ResolveFn<Lesson> = async (route) => {
    const ref = chapter.lessons.find((l) => l.id === route.paramMap.get('lessonId'));
    if (!ref) {
      const router = inject(Router);
      return new RedirectCommand(router.createUrlTree(['/', versionId, 'kapitel', chapter.id]));
    }
    return ref.load();
  };

  return [
    {
      path: '',
      title: chapter.title,
      data: { chapter },
      loadComponent: () =>
        import('./chapter-overview/chapter-overview').then((m) => m.ChapterOverview),
    },
    {
      path: ':lessonId',
      data: { chapter },
      resolve: { lesson: lessonResolver },
      title: (route) =>
        chapter.lessons.find((l) => l.id === route.paramMap.get('lessonId'))?.title ??
        chapter.title,
      loadComponent: () => import('./lesson-page/lesson-page').then((m) => m.LessonPage),
    },
  ];
}
