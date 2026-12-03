import { describe, expect, it } from 'vitest';
import { parseSuppliedQuestionSets } from './supplied-question-sets';

const question = { id: 'source-1', type: 'essay', prompt: 'Giải thích.', options: [],
  answers: ['Đáp án tham khảo.'], explanation: '', grade: '10', chapter: 'Chương 1', topic: 'Bài 1' };
const set = { id: 'geo10-topic-01', title: 'Bài 1', kind: 'topic', questionIds: ['source-1'] };

describe('supplied question collections', () => {
  it('resolves ordered question references while retaining the full source material', () => {
    const result = parseSuppliedQuestionSets({ questions: [question], sets: [set] });
    expect(result[0].questions).toEqual([question]);
    expect(result[0]).toMatchObject({ id: set.id, kind: 'topic', mode: 'questions' });
  });

  it('normalizes older source sets by content while retaining questions with different supplied data', () => {
    const repeated = { ...question, id: 'source-2', explanation: 'Different attribution.' };
    const table = { ...question, id: 'table', context: '2020 | 10' };
    const questions = [question, repeated, table];
    const result = parseSuppliedQuestionSets({ questions, sets: [{ ...set, questionIds: questions.map(q => q.id) }] });
    expect(result[0].questions).toEqual([question, table]);
    expect(questions).toHaveLength(3);
  });

  it('rejects missing, repeated and malformed questions instead of dropping them', () => {
    for (const data of [
      { questions: [question], sets: [{ ...set, questionIds: ['missing'] }] },
      { questions: [question], sets: [{ ...set, questionIds: ['source-1', 'source-1'] }] },
      { questions: [question, question], sets: [set] },
      { questions: [{ ...question, answers: [] }], sets: [set] },
      { questions: [question], sets: [set, set] },
    ]) expect(() => parseSuppliedQuestionSets(data)).toThrow();
  });
});
