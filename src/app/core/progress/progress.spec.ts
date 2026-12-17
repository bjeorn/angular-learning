import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { COURSE_VERSIONS } from '../content/versions';
import { CourseVersion } from '../models/course.model';
import { Chapter, Lesson } from '../models/lesson.model';
import { ProgressService } from './progress';

const load = () => Promise.resolve({} as Lesson);
const chapters: Chapter[] = [
  {
    id: 'a',
    title: 'A',
    summary: '',
    icon: 'x',
    lessons: [
      { id: 'l1', title: 'L1', summary: '', level: 'grund', estimatedMinutes: 5, load },
      { id: 'l2', title: 'L2', summary: '', level: 'grund', estimatedMinutes: 5, load },
    ],
  },
  { id: 'b', title: 'B', summary: '', icon: 'x', lessons: [] },
];

const version = (id: string): CourseVersion => ({
  id,
  label: id,
  angular: '1',
  material: '1',
  status: id === 'v1' ? 'aktuell' : 'äldre',
  highlights: '',
  chapters,
});

describe('ProgressService', () => {
  let service: ProgressService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: COURSE_VERSIONS, useValue: [version('v1'), version('v2')] },
        provideRouter([{ path: '**', children: [] }]),
      ],
    });
    service = TestBed.inject(ProgressService);
  });

  it('börjar utan framsteg', () => {
    expect(service.overallProgress()).toEqual({ completed: 0, total: 2, percent: 0 });
    expect(service.hasProgress()).toBe(false);
  });

  it('räknar klara lektioner per kapitel och totalt', () => {
    service.setLessonCompleted('a', 'l1');
    expect(service.isLessonCompleted('a', 'l1')).toBe(true);
    expect(service.chapterProgress().get('a')).toEqual({ completed: 1, total: 2, percent: 50 });
    expect(service.chapterProgress().get('b')).toEqual({ completed: 0, total: 0, percent: 0 });
    expect(service.overallProgress().percent).toBe(50);
  });

  it('kan avmarkera en lektion', () => {
    service.setLessonCompleted('a', 'l1');
    service.setLessonCompleted('a', 'l1', false);
    expect(service.isLessonCompleted('a', 'l1')).toBe(false);
  });

  it('behåller samma referens när inget ändras', () => {
    service.setLessonCompleted('a', 'l1');
    const before = service.completedLessons();
    service.setLessonCompleted('a', 'l1');
    expect(service.completedLessons()).toBe(before);
  });

  it('sparar senaste quizresultatet och övningar', () => {
    service.recordQuizResult('a/l1/q', { correct: 1, total: 3 });
    service.recordQuizResult('a/l1/q', { correct: 3, total: 3 });
    service.completeExercise('a/l1/e');
    expect(service.quizResult('a/l1/q')).toEqual({ correct: 3, total: 3 });
    expect(service.isExerciseCompleted('a/l1/e')).toBe(true);
  });

  it('reset nollställer allt', () => {
    service.setLessonCompleted('a', 'l1');
    service.recordQuizResult('q', { correct: 1, total: 1 });
    service.completeExercise('e');
    service.reset();
    expect(service.hasProgress()).toBe(false);
    expect(service.overallProgress().completed).toBe(0);
  });

  it('räknar lektioner separat per kursversion', async () => {
    service.setLessonCompleted('a', 'l1');
    await TestBed.inject(Router).navigateByUrl('/v2');
    expect(service.isLessonCompleted('a', 'l1')).toBe(false);
    expect(service.overallProgress().completed).toBe(0);

    await TestBed.inject(Router).navigateByUrl('/v1/kapitel/a');
    expect(service.isLessonCompleted('a', 'l1')).toBe(true);
  });
});
