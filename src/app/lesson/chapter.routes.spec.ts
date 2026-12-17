import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Chapter, Lesson } from '../core/models/lesson.model';
import { chapterRoutes } from './chapter.routes';

const lesson: Lesson = {
  id: 'l1',
  title: 'Lektion 1',
  intro: 'Ingress',
  objectives: ['Mål'],
  walkthrough: [],
  bestPractice: { do: [], dont: [] },
  quiz: { id: 'quiz', questions: [] },
  summary: ['Punkt'],
  readMore: [{ title: 'Docs', url: 'https://angular.dev/overview', source: 'guide' }],
};
const chapter: Chapter = {
  id: 'test',
  title: 'Testkapitel',
  summary: '',
  icon: 'x',
  lessons: [
    {
      id: 'l1',
      title: 'Lektion 1',
      summary: '',
      level: 'grund',
      estimatedMinutes: 1,
      load: () => Promise.resolve(lesson),
    },
  ],
};

describe('chapterRoutes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{ path: 'kapitel/test', loadChildren: () => chapterRoutes(chapter) }],
          withComponentInputBinding(),
        ),
      ],
    });
  });

  it('visar kapitelöversikten', async () => {
    const harness = await RouterTestingHarness.create('/kapitel/test');
    expect(harness.routeNativeElement?.textContent).toContain('Testkapitel');
  });

  it('laddar och visar en lektion', async () => {
    const harness = await RouterTestingHarness.create('/kapitel/test/l1');
    expect(harness.routeNativeElement?.textContent).toContain('Ingress');
  });

  it('skickar okända lektioner till kapitlet', async () => {
    await RouterTestingHarness.create('/kapitel/test/finns-inte');
    expect(TestBed.inject(Router).url).toBe('/kapitel/test');
  });
});
