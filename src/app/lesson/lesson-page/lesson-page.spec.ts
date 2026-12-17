import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Chapter, Lesson } from '../../core/models/lesson.model';
import { LessonPage } from './lesson-page';

const baseLesson: Lesson = {
  id: 'l1',
  title: 'Lektion 1',
  intro: 'Ingress',
  objectives: ['Mål ett', 'Mål två'],
  walkthrough: [{ kind: 'explanation', title: 'Förklaring', paragraphs: ['Text'] }],
  bestPractice: { do: ['Gör så'], dont: ['Gör inte så'] },
  quiz: { id: 'quiz', questions: [] },
  summary: ['Ett', 'Två', 'Tre'],
  readMore: [
    {
      title: 'Signals',
      url: 'https://angular.dev/guide/signals',
      source: 'guide',
      description: 'Beskrivning',
    },
  ],
};

const chapter: Chapter = {
  id: 'test',
  title: 'Testkapitel',
  summary: '',
  icon: 'x',
  lessons: [],
};

function render(lesson: Lesson): HTMLElement {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(LessonPage);
  fixture.componentRef.setInput('chapter', chapter);
  fixture.componentRef.setInput('lesson', lesson);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

function partHeadings(el: HTMLElement): string[] {
  return [...el.querySelectorAll('h2.part-heading')].map((h) =>
    (h.textContent ?? '').replace(/\s+/g, ' ').trim(),
  );
}

describe('LessonPage', () => {
  it('visar mallens delar i fast ordning och hoppar över valfria delar som saknas', () => {
    const el = render(baseLesson);
    expect(partHeadings(el)).toEqual([
      '1 Genomgång',
      '2 Best practice',
      '3 Testa dig själv',
      '4 Sammanfattning',
      '5 Läs mer',
    ]);
  });

  it('numrerar om när de valfria delarna finns med', () => {
    const el = render({
      ...baseLesson,
      pitfalls: [{ kind: 'callout', tone: 'warning', text: 'Akta' }],
      exercises: [{ kind: 'exercise', id: 'o1', title: 'Övning', instructions: 'Gör' }],
    });
    expect(partHeadings(el)).toEqual([
      '1 Genomgång',
      '2 Vanliga misstag',
      '3 Best practice',
      '4 Öva',
      '5 Testa dig själv',
      '6 Sammanfattning',
      '7 Läs mer',
    ]);
    const outline = [...el.querySelectorAll('.outline a')].map((a) => a.textContent?.trim());
    expect(outline).toEqual([
      'Genomgång',
      'Vanliga misstag',
      'Best practice',
      'Öva',
      'Testa dig själv',
      'Sammanfattning',
      'Läs mer',
    ]);
  });

  it('länkar till dokumentationen i en ny flik', () => {
    const link = render(baseLesson).querySelector<HTMLAnchorElement>('.read-more a');
    expect(link?.href).toBe('https://angular.dev/guide/signals');
    expect(link?.target).toBe('_blank');
    expect(link?.rel).toBe('noopener');
    expect(link?.textContent).toContain('angular.dev');
  });
});
