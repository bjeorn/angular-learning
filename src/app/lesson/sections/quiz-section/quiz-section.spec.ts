import { TestBed } from '@angular/core/testing';
import { Quiz, QuizQuestion } from '../../../core/models/lesson.model';
import { isCorrect, optionResult, QuizSection } from './quiz-section';

const question: QuizQuestion = {
  id: 'q',
  type: 'multiple',
  prompt: '',
  options: [
    { id: 'a', text: 'A' },
    { id: 'b', text: 'B' },
    { id: 'c', text: 'C' },
  ],
  correct: ['a', 'c'],
  explanation: '',
};

describe('isCorrect', () => {
  it('kräver alla rätta alternativ, i valfri ordning', () => {
    expect(isCorrect(question, ['c', 'a'])).toBe(true);
    expect(isCorrect(question, ['a'])).toBe(false);
  });

  it('underkänner felaktiga extra val och tomt svar', () => {
    expect(isCorrect(question, ['a', 'b', 'c'])).toBe(false);
    expect(isCorrect(question)).toBe(false);
  });
});

describe('optionResult', () => {
  it('skiljer på valda och missade rätta svar och på felaktiga val', () => {
    const selected = ['a', 'b'];
    expect(optionResult(question, 'a', selected)).toBe('chosen-correct');
    expect(optionResult(question, 'b', selected)).toBe('chosen-wrong');
    expect(optionResult(question, 'c', selected)).toBe('missed');
    expect(optionResult(question, 'b', [])).toBe('none');
  });
});

describe('QuizSection', () => {
  it('visar efter rättning vilka alternativ som var rätt', async () => {
    const quiz: Quiz = { id: 'quiz', questions: [question] };
    const fixture = TestBed.createComponent(QuizSection);
    fixture.componentRef.setInput('section', quiz);
    fixture.componentRef.setInput('scope', 'kapitel/lektion');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    // Välj ett rätt (a) och ett fel (b) alternativ, missa c.
    const boxes = el.querySelectorAll<HTMLInputElement>('mat-checkbox input');
    boxes[0].click();
    boxes[1].click();
    await fixture.whenStable();
    expect(el.querySelectorAll('.marker')).toHaveLength(0);

    Array.from(el.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === 'Rätta')!
      .click();
    await fixture.whenStable();

    const markers = Array.from(el.querySelectorAll('mat-checkbox')).map(
      (c) => c.querySelector('.marker')?.textContent?.trim() ?? '',
    );
    expect(markers[0]).toContain('Rätt svar, du valde det');
    expect(markers[1]).toContain('Fel, du valde det');
    expect(markers[2]).toContain('Rätt svar, du missade det');
  });
});
