interface QuestionContent {
  prompt: string;
  context?: string;
}
export function questionContentKey(question: QuestionContent): string;
export function uniqueQuestionContent<T extends QuestionContent>(questions: readonly T[]): T[];
export function requireUniqueQuestionContent(questions: readonly QuestionContent[]): void;
