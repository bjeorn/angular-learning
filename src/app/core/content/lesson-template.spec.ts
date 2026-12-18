import { Lesson } from '../models/lesson.model';
import { findTerm } from './glossary';
import { VERSIONS } from './versions';

/** Värdar som räknas som officiell dokumentation under "Läs mer". */
const OFFICIAL_DOC_HOSTS = ['angular.dev', 'material.angular.dev'];

/**
 * Kontrollerar att varje registrerad lektion följer lektionsmallen. TypeScript ser redan till
 * att delarna finns; här kontrolleras det som typerna inte kan uttrycka.
 */
describe('Lektionsmallen', () => {
  const refs = VERSIONS.flatMap((version) =>
    version.chapters.flatMap((chapter) =>
      chapter.lessons.map((ref) => ({ chapter: `${version.id}/${chapter.id}`, ref })),
    ),
  );

  it('har minst en lektion att kontrollera', () => {
    expect(refs.length).toBeGreaterThan(0);
  });

  for (const { chapter, ref } of refs) {
    describe(`${chapter}/${ref.id}`, () => {
      let lesson: Lesson;

      beforeAll(async () => {
        lesson = await ref.load();
      });

      it('har samma id och titel som i kapitlet', () => {
        expect(lesson.id).toBe(ref.id);
        expect(lesson.title).toBe(ref.title);
      });

      it('har 2-5 mål', () => {
        expect(lesson.objectives.length).toBeGreaterThanOrEqual(2);
        expect(lesson.objectives.length).toBeLessThanOrEqual(5);
      });

      it('har en genomgång', () => {
        expect(lesson.walkthrough.length).toBeGreaterThan(0);
      });

      it('har best practice med både gör och undvik', () => {
        expect(lesson.bestPractice.do.length).toBeGreaterThan(0);
        expect(lesson.bestPractice.dont.length).toBeGreaterThan(0);
      });

      it('har ett quiz där varje fråga har minst ett rätt svar bland alternativen', () => {
        expect(lesson.quiz.questions.length).toBeGreaterThan(0);
        for (const question of lesson.quiz.questions) {
          const optionIds = question.options.map((o) => o.id);
          expect(question.correct.length).toBeGreaterThan(0);
          for (const id of question.correct) {
            expect(optionIds).toContain(id);
          }
          if (question.type === 'single') {
            expect(question.correct.length).toBe(1);
          }
        }
      });

      it('har unika id:n för övningar och quizfrågor', () => {
        const exerciseIds = (lesson.exercises ?? []).map((e) => e.id);
        expect(new Set(exerciseIds).size).toBe(exerciseIds.length);
        const questionIds = lesson.quiz.questions.map((q) => q.id);
        expect(new Set(questionIds).size).toBe(questionIds.length);
      });

      it('har en sammanfattning med 3-6 punkter', () => {
        expect(lesson.summary.length).toBeGreaterThanOrEqual(3);
        expect(lesson.summary.length).toBeLessThanOrEqual(6);
      });

      it('länkar till den officiella dokumentationen under "Läs mer"', () => {
        expect(lesson.readMore.length).toBeGreaterThan(0);
        for (const link of lesson.readMore) {
          const url = new URL(link.url);
          expect(url.protocol).toBe('https:');
          expect(OFFICIAL_DOC_HOSTS).toContain(url.host);
        }
        const urls = lesson.readMore.map((l) => l.url);
        expect(new Set(urls).size).toBe(urls.length);
      });

      it('markerar bara termer som finns i ordlistan', () => {
        // JSON.stringify tar med all text i lektionen; funktioner (komponentladdare) hoppas över.
        const text = JSON.stringify(lesson);
        for (const match of text.matchAll(/<dfn(?: title=\\"([^"\\]*)\\")?>([^<]*)<\/dfn>/g)) {
          const key = match[1] ?? match[2];
          expect(findTerm(key), `<dfn> utan post i ordlistan: ${key}`).toBeDefined();
        }
      });
    });
  }
});
