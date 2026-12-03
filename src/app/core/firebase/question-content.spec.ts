import { describe, expect, it } from 'vitest';
import { questionContentKey, requireUniqueQuestionContent, uniqueQuestionContent } from './question-content.mjs';

describe('question content identity', () => {
  it('recognizes repeated Vietnamese prompts independently of source IDs, choices, explanations and Unicode form', () => {
    const first = { id: 'a', prompt: 'Nghề nào sử dụng trực tiếp kĩ năng đo đạc và lập bản đồ?', options: ['A', 'B'] };
    const repeated = { ...first, id: 'b', prompt: `  ${first.prompt.toUpperCase().normalize('NFD')}\n`, options: ['B', 'A'], explanation: 'SGK' };
    expect(questionContentKey(repeated)).toBe(questionContentKey(first));
    expect(uniqueQuestionContent([first, repeated])).toEqual([first]);
    expect(() => requireUniqueQuestionContent([first, repeated])).toThrow('Câu 2 trùng nội dung với câu 1');
  });

  it('keeps distinct tables, numbers and Vietnamese accents and preserves original records', () => {
    const questions = [
      { prompt: 'Nhận xét bảng số liệu.', context: 'Năm | Giá trị\n2020 | 10' },
      { prompt: 'Nhận xét bảng số liệu.', context: 'Năm | Giá trị\n2020 | 20' },
      { prompt: 'Chỉ ra hướng đông.' }, { prompt: 'Chỉ ra hướng đồng.' },
    ];
    const original = structuredClone(questions);
    expect(uniqueQuestionContent(questions)).toEqual(questions);
    expect(() => requireUniqueQuestionContent(questions)).not.toThrow();
    expect(questions).toEqual(original);
    expect(questionContentKey({ prompt: ' Câu hỏi? ' })).toBe(questionContentKey({ prompt: 'câu hỏi.' }));
  });
});
