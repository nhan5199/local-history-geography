import games from '../../../../../content/games.json';
import books from '../../../../../content/books/manifest.json';
import { validateLearningQuestion, validateQuestionSet } from '../../../core/firebase/question-library.service';
import { validateMediaRecord } from '../../../core/firebase/media-library.service';
import { CURRICULUM_LESSONS } from './curriculum-lessons';

describe('supplied curriculum content', () => {
  it('connects each lesson to a real source book and valid four-choice quizzes', () => {
    expect(CURRICULUM_LESSONS).toHaveLength(6);
    expect(new Set(CURRICULUM_LESSONS.map(l => l.id)).size).toBe(6);
    for (const lesson of CURRICULUM_LESSONS) {
      expect(books.some(book => book.id === lesson.source?.bookId)).toBe(true);
      expect(lesson.source?.locator).toMatch(/Chủ đề/);
      expect(lesson.sections).toHaveLength(2);
      for (const quiz of lesson.quiz) {
        expect(quiz.choices).toHaveLength(4);
        expect(new Set(quiz.choices).size).toBe(4);
        expect(Number.isInteger(quiz.answerIndex) && quiz.answerIndex >= 0 && quiz.answerIndex < 4).toBe(true);
      }
    }
  });

  it('accepts every book using the production media validator', () => {
    for (const book of books) {
      expect(validateMediaRecord(book.id, { ...book, published: true,
        storagePath: `published/media/book/${book.id}.pdf` }, 'book')?.id).toBe(book.id);
    }
  });

  it('loads all four games through the production record and question validators', () => {
    expect(games).toHaveLength(4);
    for (const [index, game] of games.entries()) {
      const id = `game-${index}`;
      // Simulate Firebase omitting empty options for missing-word questions.
      const record = { ...game, id, questions: game.questions.map(q => q.type === 'fill' ? { ...q, options: undefined } : q) };
      const validated = validateQuestionSet(id, record, 'game');
      expect(validated?.questions).toHaveLength(4);
      for (const question of validated!.questions) {
        expect(validateLearningQuestion(question, 'game')).toBe(true);
        expect(question.explanation).toMatch(/Nguồn:|Hoạt động mở rộng/);
      }
    }
  });
});
