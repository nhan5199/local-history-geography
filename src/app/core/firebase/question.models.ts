export type QuestionType = 'single' | 'multiple' | 'yesno' | 'order' | 'match' | 'fill' | 'essay';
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
  essay: 'Tự luận · Tự đối chiếu',
};
