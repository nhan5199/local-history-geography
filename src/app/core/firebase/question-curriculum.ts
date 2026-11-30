import type { LearningQuestion } from './question.models';

export const CURRICULUM_LIMITS = { grade: 20, chapter: 160, topic: 200, source: 240 } as const;
export type CurriculumField = 'grade' | 'chapter' | 'topic';

export function validCurriculumText(value: unknown, max: number): value is string {
  return typeof value === 'string' && !!value.trim() && value.length <= max &&
    !/[\u0000-\u001f\u007f\u2028\u2029]/.test(value);
}

export function curriculumOptions(questions: readonly LearningQuestion[], field: CurriculumField): string[] {
  return [...new Set(questions.map(question => question[field]).filter((value): value is string => !!value))]
    .sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
}

export function matchesCurriculum(question: LearningQuestion, grade: string, chapter: string, topic: string): boolean {
  return (!grade || question.grade === grade) && (!chapter || question.chapter === chapter) &&
    (!topic || question.topic === topic);
}
