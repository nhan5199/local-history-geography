export type QuestionType = 'single' | 'multiple' | 'yesno' | 'order' | 'match' | 'fill' | 'essay' | 'grid' | 'group';
export const REVIEW_TYPES = ['single', 'multiple', 'yesno', 'essay', 'grid', 'group'] as const;
export const GAME_TYPES = ['single', 'multiple', 'yesno', 'order', 'match', 'fill'] as const;
export function supportedQuestion(type: unknown, mode: string): type is QuestionType {
  const types: readonly string[] = mode === 'questions' ? REVIEW_TYPES : mode === 'game' ? GAME_TYPES : [];
  return typeof type === 'string' && types.includes(type);
}

export interface LearningQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  options: string[];
  answers: string[];
  explanation: string;
  /** Omitted on legacy questions, which remain available as unassigned. */
  subject?: string;
  grade?: string;
  chapter?: string;
  topic?: string;
  /** Attribution and the supplied tables/subparts needed to answer independently. */
  source?: string;
  context?: string;
  /** Older published sets omit this field; readers treat omission as level 1. */
  difficulty?: number;
}
export interface BankQuestion extends LearningQuestion {
  difficulty: number;
  mode: 'questions' | 'game';
  createdAt: number;
  createdBy: string;
}
export interface QuestionSet {
  regionIds?: string[];
  id: string;
  title: string;
  mode: 'questions' | 'game';
  questions: LearningQuestion[];
  createdAt: number;
  createdBy: string;
}
export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  single: 'Một đáp án đúng', multiple: 'Nhiều đáp án đúng', yesno: 'Đúng / Sai',
  order: 'Sắp xếp thứ tự', match: 'Ghép cặp', fill: 'Điền từ còn thiếu',
  grid: 'Tìm ô trên bản đồ', group: 'Phân nhóm',
  essay: 'Tự luận · Tự đối chiếu',
};
