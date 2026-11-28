export type LessonCategory = 'History' | 'Geography';

export interface QuizQuestion {
  prompt: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
}

export interface Lesson {
  source?: { id: string; bookId: string; locator: string };
  regionIds?: string[];
  id: string;
  category: LessonCategory;
  title: string;
  subtitle: string;
  duration: number;
  level: string;
  illustration: string;
  color: 'mint' | 'peach' | 'lavender' | 'sky';
  learningGoals: string[];
  sections: { heading: string; body: string; tryIt: string; bodyVi?: string; tryItVi?: string }[];
  quiz: QuizQuestion[];
}
