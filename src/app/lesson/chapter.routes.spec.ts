import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { COURSE_VERSIONS } from '../core/content/versions';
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
        {
          provide: COURSE_VERSIONS,
          useValue: [
            {
              id: 'v1',
              label: 'Test 1',
              angular: '1',
              material: '1',
              status: 'aktuell',
              highlights: '',
              chapters: [chapter],
            },
          ],
        },
        provideRouter(
          [{ path: 'v1/kapitel/test', loadChildren: () => chapterRoutes('v1', chapter) }],
          withComponentInputBinding(),
        ),
      ],
    });
  });

  it('visar kapitelöversikten', async () => {
    const harness = await RouterTestingHarness.create('/v1/kapitel/test');
    expect(harness.routeNativeElement?.textContent).toContain('Testkapitel');
  });

  it('laddar och visar en lektion', async () => {
    const harness = await RouterTestingHarness.create('/v1/kapitel/test/l1');
    expect(harness.routeNativeElement?.textContent).toContain('Ingress');
  });

  it('skickar okända lektioner till kapitlet', async () => {
    await RouterTestingHarness.create('/v1/kapitel/test/finns-inte');
    expect(TestBed.inject(Router).url).toBe('/v1/kapitel/test');
  });
});
