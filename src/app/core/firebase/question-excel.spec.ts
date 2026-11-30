import { describe, expect, it } from 'vitest';
import * as xlsx from 'xlsx';
import { parseQuestionExcel } from './question-excel';

const headers = ['Loại câu hỏi', 'Câu hỏi', 'Lựa chọn', 'Đáp án', 'Giải thích'];

function workbookFile(rows: unknown[][], withDifficulty = false): File {
  const book = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(book, xlsx.utils.aoa_to_sheet([
    withDifficulty ? [...headers, 'Độ khó'] : headers, ...rows,
  ]), 'Questions');
  return new File([xlsx.write(book, { type: 'array', bookType: 'xlsx' })], 'questions.xlsx');
}

describe('question Excel import', () => {
  it('assigns one normalized subject per workbook and distinguishes imports in different subjects', async () => {
    const file = workbookFile([['single', 'Một cộng một?', '1|2', '2', '']]);
    const maths = await parseQuestionExcel(file, 'questions', '  toa\u0301n  ');
    const repeated = await parseQuestionExcel(file, 'questions', 'Toán');
    const language = await parseQuestionExcel(file, 'questions', 'Tiếng Việt');
    expect(maths[0].subject).toBe('Toán');
    expect(repeated).toEqual(maths);
    expect(language[0].subject).toBe('Tiếng Việt');
    expect(language[0].id).not.toBe(maths[0].id);
    expect((await parseQuestionExcel(file, 'questions'))[0].subject).toBeUndefined();
    const custom = await parseQuestionExcel(file, 'questions', 'Kĩ năng sống');
    const customRepeat = await parseQuestionExcel(file, 'questions', 'kĩ năng sống');
    expect(customRepeat[0].id).toBe(custom[0].id);
    await expect(parseQuestionExcel(file, 'questions', '   ')).rejects.toThrow('môn học');
    await expect(parseQuestionExcel(file, 'questions', 'a'.repeat(81))).rejects.toThrow('môn học');
  });

  it('normalizes and validates all six game question forms', async () => {
    const file = workbookFile([
      ['single', 'Một?', 'A|B', 'A', ''],
      ['multiple', 'Nhiều?', 'A|B|C', 'A|C', ''],
      ['yesno', 'Đúng không?', '', 'Sai', ''],
      ['order', 'Thứ tự?', '2|1|3', '1|2|3', ''],
      ['match', 'Ghép?', 'Một|Hai', '1|2', ''],
      ['fill', 'Điền?', '', 'Đông|hướng Đông', ''],
    ]);
    const questions = await parseQuestionExcel(file, 'game');
    expect(questions.map(question => question.type)).toEqual(['single', 'multiple', 'yesno', 'order', 'match', 'fill']);
    expect(questions[2].answers).toEqual(['false']);
    expect(questions[4].options.map((left, index) => [left, questions[4].answers[index]])).toEqual([['Một', '1'], ['Hai', '2']]);
    expect(questions[5].options).toEqual([]);
    expect(questions.every(question => question.difficulty === 1)).toBe(true);
  });

  it('imports essay references intact with optional curriculum columns and keeps legacy sheets valid', async () => {
    const book = xlsx.utils.book_new();
    const reference = 'a) So sánh A | B.\nb) Giải thích và tính toán. '.repeat(20);
    xlsx.utils.book_append_sheet(book, xlsx.utils.aoa_to_sheet([
      [...headers, 'Độ khó', 'Lớp', 'Chương', 'Chủ đề', 'Nguồn', 'Dữ liệu kèm theo'],
      ['tự luận', 'Giải thích.', '', reference, '', 3, '10', 'Chương 1', 'Bài 2', 'SGK tr. 7', 'Năm | Giá trị\n2020 | 10'],
    ]), 'Questions');
    const file = new File([xlsx.write(book, { type: 'array', bookType: 'xlsx' })], 'essay.xlsx');
    const questions = await parseQuestionExcel(file, 'questions', 'Địa lí');
    expect(questions[0]).toMatchObject({ type: 'essay', options: [], answers: [reference.trim()], grade: '10',
      chapter: 'Chương 1', topic: 'Bài 2', source: 'SGK tr. 7', context: 'Năm | Giá trị\n2020 | 10', difficulty: 3 });
    await expect(parseQuestionExcel(file, 'game', 'Địa lí')).rejects.toThrow('loại câu hỏi');
    await expect(parseQuestionExcel(workbookFile([['essay', 'Thiếu đáp án', '', '', '']]), 'questions')).rejects.toThrow('Dòng 2');
  });

  it('reads difficulty from the new column and defaults blank cells to level 1', async () => {
    const file = workbookFile([
      ['single', 'Một?', 'A|B', 'A', '', 5],
      ['single', 'Hai?', 'A|B', 'B', '', ''],
    ], true);
    const questions = await parseQuestionExcel(file, 'questions');
    expect(questions.map(question => question.difficulty)).toEqual([5, 1]);
    expect((await parseQuestionExcel(file, 'questions')).map(question => question.id))
      .toEqual(questions.map(question => question.id));
  });

  it('rejects invalid difficulty with the physical spreadsheet row', async () => {
    await expect(parseQuestionExcel(workbookFile([
      ['single', 'Một?', 'A|B', 'A', '', 1],
      ['single', 'Hai?', 'A|B', 'B', '', 2.5],
    ], true), 'questions')).rejects.toThrow('Dòng 3: độ khó');
    await expect(parseQuestionExcel(workbookFile([
      ['single', 'Một?', 'A|B', 'A', '', 5],
    ]), 'questions')).rejects.toThrow('cần tiêu đề cột');
  });

  it('rejects game-only types and identifies the physical spreadsheet row', async () => {
    const file = workbookFile([
      ['single', 'Một?', 'A|B', 'A', ''],
      [],
      ['order', 'Thứ tự?', '2|1', '1|2', ''],
    ]);
    await expect(parseQuestionExcel(file, 'questions')).rejects.toThrow('Dòng 4');
  });

  it('rejects invalid answer alignment and formulas', async () => {
    await expect(parseQuestionExcel(workbookFile([
      ['match', 'Ghép?', 'Một|Hai', '1', ''],
    ]), 'game')).rejects.toThrow('Dòng 2');
    const book = xlsx.utils.book_new();
    const sheet = xlsx.utils.aoa_to_sheet([headers, ['single', 'Một?', 'A|B', 'A', '']]);
    sheet['B2'] = { t: 'n', f: '1+1', v: 2 };
    xlsx.utils.book_append_sheet(book, sheet, 'Questions');
    const file = new File([xlsx.write(book, { type: 'array', bookType: 'xlsx' })], 'formulas.xlsx');
    await expect(parseQuestionExcel(file, 'questions')).rejects.toThrow('công thức');
  });

  it('rejects rows beyond the 100-question limit instead of importing a prefix', async () => {
    const rows = Array.from({ length: 101 }, () => ['single', 'Một?', 'A|B', 'A', '']);
    await expect(parseQuestionExcel(workbookFile(rows), 'questions')).rejects.toThrow('100');
  });
});
