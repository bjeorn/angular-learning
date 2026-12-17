import { QuizQuestion } from '../../../core/models/lesson.model';
import { isCorrect } from './quiz-section';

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
