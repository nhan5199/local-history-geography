import type { LearningQuestion, QuestionSet } from './question.models';
import { validateLearningQuestion } from './question-library.service';
import { uniqueQuestionContent } from './question-content.mjs';

export interface SuppliedQuestionSet extends QuestionSet {
  kind: 'topic' | 'chapter' | 'semester';
}
let geography: Promise<SuppliedQuestionSet[]> | undefined;

/** Explicit teacher preview; never a substitute for a failed Firebase catalog. */
export function loadGeographyQuestionSets(): Promise<SuppliedQuestionSet[]> {
  geography ??= fetch('/supplied-question-sets/geography10.json', { signal: AbortSignal.timeout(15000) })
    .then(async response => {
      if (!response.ok) throw new Error('Không tải được bộ đề từ tài liệu.');
      const text = await response.text();
      if (text.length > 2 * 1024 * 1024) throw new Error('Gói câu hỏi vượt giới hạn.');
      return parseSuppliedQuestionSets(JSON.parse(text));
    }).catch(error => { geography = undefined; throw error; });
  return geography;
}

export function parseSuppliedQuestionSets(value: unknown): SuppliedQuestionSet[] {
  if (!value || typeof value !== 'object') throw new Error('Gói câu hỏi không hợp lệ.');
  const data = value as Record<string, unknown>;
  const questions = data['questions'];
  const sets = data['sets'];
  if (!Array.isArray(questions) || !questions.length || questions.length > 1000 ||
      !questions.every(question => validateLearningQuestion(question, 'questions')) ||
      new Set(questions.map(question => question.id)).size !== questions.length ||
      !Array.isArray(sets) || !sets.length || sets.length > 100) throw new Error('Gói câu hỏi không hợp lệ.');
  const byId = new Map<string, LearningQuestion>(questions.map(question => [question.id, question]));
  const seen = new Set<string>();
  return sets.map(set => {
    if (!set || typeof set !== 'object' || typeof set.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(set.id) || seen.has(set.id) ||
        typeof set.title !== 'string' || !set.title.trim() || set.title.length > 120 ||
        !['topic', 'chapter', 'semester'].includes(set.kind) || !Array.isArray(set.questionIds) ||
        !set.questionIds.length || set.questionIds.length > 100 || new Set(set.questionIds).size !== set.questionIds.length ||
        !set.questionIds.every((id: unknown) => typeof id === 'string' && byId.has(id))) {
      throw new Error('Bộ đề có mã câu bị thiếu, trùng hoặc không hợp lệ.');
    }
    seen.add(set.id);
    return { id: set.id, title: set.title, kind: set.kind, mode: 'questions',
      createdAt: Date.UTC(2026, 10, 29), createdBy: 'owner-source',
      questions: uniqueQuestionContent(set.questionIds.map((id: string) => byId.get(id)!)) };
  });
}
