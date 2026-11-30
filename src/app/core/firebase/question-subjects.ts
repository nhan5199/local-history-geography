import type { LearningQuestion, QuestionSet } from './question.models';

export const MAX_SUBJECT_LENGTH = 80;
export const UNASSIGNED_SUBJECT = 'Chưa phân môn';
export const SUGGESTED_SUBJECTS = [
  'Giáo dục địa phương', 'Toán', 'Tiếng Việt', 'Tiếng Anh', 'Đạo đức',
  'Tự nhiên và Xã hội', 'Khoa học', 'Lịch sử và Địa lí', 'Địa lí', 'Lịch sử', 'Tin học',
  'Công nghệ', 'Âm nhạc', 'Mĩ thuật', 'Giáo dục thể chất', 'Hoạt động trải nghiệm',
] as const;

export function normalizeSubject(value: string): string {
  const normalized = value.normalize('NFC').trim().replace(/\s+/g, ' ');
  return SUGGESTED_SUBJECTS.find(subject => subject.toLocaleLowerCase('vi') === normalized.toLocaleLowerCase('vi')) ?? normalized;
}

export function validSubject(value: unknown): value is string {
  return typeof value === 'string' && value.length <= MAX_SUBJECT_LENGTH &&
    !/[\u0000-\u001f\u007f\u2028\u2029]/.test(value) && !!normalizeSubject(value);
}

export function subjectLabel(question: LearningQuestion): string {
  return question.subject ? normalizeSubject(question.subject) : UNASSIGNED_SUBJECT;
}

export function subjectValue(question: LearningQuestion): string {
  return question.subject ? `subject:${normalizeSubject(question.subject).toLocaleLowerCase('vi')}` : 'unassigned';
}

export function subjectOptions(questions: readonly LearningQuestion[]): { value: string; label: string }[] {
  const options = new Map(questions.map(question => [subjectValue(question), subjectLabel(question)]));
  return Array.from(options, ([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, 'vi'));
}

export function matchesSubject(set: QuestionSet, value: string): boolean {
  return !value || set.questions.some(question => subjectValue(question) === value);
}

export function setSubjectLabel(set: QuestionSet): string {
  return subjectOptions(set.questions).map(option => option.label).join(' · ');
}
