import type { LearningQuestion, QuestionType } from './question.models';
import type { QuestionMode } from './question-library.service';
import { validateLearningQuestion } from './question-library.service';
import { normalizeSubject, validSubject } from './question-subjects';

const HEADERS = ['Loại câu hỏi', 'Câu hỏi', 'Lựa chọn', 'Đáp án', 'Giải thích'] as const;
const DIFFICULTY_HEADER = 'Độ khó';
const METADATA = { grade: 'Lớp', chapter: 'Chương', topic: 'Chủ đề', source: 'Nguồn', context: 'Dữ liệu kèm theo' } as const;
const TYPES: QuestionType[] = ['single', 'multiple', 'yesno', 'order', 'match', 'fill', 'essay'];
const TYPE_ALIASES: Record<string, QuestionType> = {
  single: 'single', multiple: 'multiple', yesno: 'yesno', order: 'order', match: 'match', fill: 'fill', essay: 'essay',
  'một đáp án': 'single', 'nhiều đáp án': 'multiple', 'đúng sai': 'yesno',
  'sắp xếp': 'order', 'ghép cặp': 'match', 'điền từ': 'fill',
  'tự luận': 'essay',
};

function split(value: string): string[] {
  return value ? value.split('|').map(part => part.trim()) : [];
}

function textCell(value: unknown): string {
  if (value == null) return '';
  return String(value).trim();
}

function checkZipEntries(bytes: Uint8Array): void {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let expanded = 0;
  let entries = 0;
  for (let at = 0; at + 46 <= bytes.length; at++) {
    if (view.getUint32(at, true) !== 0x02014b50) continue;
    const flags = view.getUint16(at + 8, true);
    const method = view.getUint16(at + 10, true);
    const uncompressed = view.getUint32(at + 24, true);
    const nameLength = view.getUint16(at + 28, true);
    const extraLength = view.getUint16(at + 30, true);
    const commentLength = view.getUint16(at + 32, true);
    const next = at + 46 + nameLength + extraLength + commentLength;
    if (next > bytes.length || flags & 1 || (method !== 0 && method !== 8) || uncompressed === 0xffffffff) {
      throw new Error('Tệp .xlsx có cấu trúc nén không được hỗ trợ.');
    }
    const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength));
    if (/vbaProject\.bin|macrosheets\//i.test(name)) throw new Error('Tệp có macro không được hỗ trợ.');
    expanded += uncompressed;
    if (expanded > 8 * 1024 * 1024 || ++entries > 200) throw new Error('Nội dung bảng tính quá lớn.');
    at = next - 1;
  }
  if (!entries) throw new Error('Tệp .xlsx không có danh mục ZIP hợp lệ.');
}

function parseRow(row: unknown[], number: number, mode: QuestionMode, id: string): LearningQuestion {
  const [rawType, rawPrompt, rawOptions, rawAnswers, rawExplanation, rawDifficulty] = row.map(textCell);
  const difficulty = rawDifficulty ? Number(rawDifficulty) : 1;
  if (!Number.isInteger(difficulty) || difficulty < 1 || difficulty > 5 ||
      (rawDifficulty && !/^[1-5]$/.test(rawDifficulty))) {
    throw new Error(`Dòng ${number}: độ khó phải là số nguyên từ 1 đến 5.`);
  }
  const type = TYPE_ALIASES[rawType.toLocaleLowerCase('vi')];
  if (!type || (mode === 'questions' && !['single', 'multiple', 'yesno', 'essay'].includes(type)) || (mode === 'game' && type === 'essay')) {
    throw new Error(`Dòng ${number}: loại câu hỏi không phù hợp. Dùng ${mode === 'questions' ? 'single, multiple, yesno, essay' : TYPES.filter(type => type !== 'essay').join(', ')}.`);
  }
  let options = split(rawOptions);
  let answers = type === 'essay' ? (rawAnswers ? [rawAnswers] : []) : split(rawAnswers);
  if (type === 'yesno') {
    if (options.length && (options.length !== 2 || options[0] !== 'Đúng' || options[1] !== 'Sai')) {
      throw new Error(`Dòng ${number}: câu Đúng/Sai để trống lựa chọn hoặc ghi Đúng|Sai.`);
    }
    options = ['Đúng', 'Sai'];
    if (answers.length === 1) {
      if (['đúng', 'true'].includes(answers[0].toLocaleLowerCase('vi'))) answers = ['true'];
      if (['sai', 'false'].includes(answers[0].toLocaleLowerCase('vi'))) answers = ['false'];
    }
  }
  const question: LearningQuestion = {
    id, type, prompt: rawPrompt, options, answers,
    explanation: rawExplanation, difficulty,
    ...Object.fromEntries(Object.keys(METADATA).flatMap((key, index) => {
      const value = textCell(row[index + 6]);
      return value ? [[key, value]] : [];
    })),
  };
  if (!validateLearningQuestion(question, mode)) {
    const detail: Record<QuestionType, string> = {
      single: 'cần ít nhất 2 lựa chọn và đúng 1 đáp án khớp lựa chọn.',
      multiple: 'cần ít nhất 2 lựa chọn và các đáp án khớp lựa chọn, không trùng nhau.',
      yesno: 'đáp án phải là Đúng hoặc Sai.',
      order: 'đáp án phải liệt kê mọi lựa chọn theo thứ tự đúng.',
      match: 'mỗi lựa chọn bên trái cần một đáp án bên phải ở cùng vị trí.',
      fill: 'để trống lựa chọn và ghi 1–5 đáp án được chấp nhận.',
      essay: 'để trống lựa chọn và ghi đáp án tham khảo đầy đủ (tối đa 6000 ký tự). Không chấm tự động.',
    };
    throw new Error(`Dòng ${number}: ${detail[type]} Câu hỏi tối đa 4000 ký tự; lựa chọn tối đa 300 ký tự. Kiểm tra độ dài các nhãn và dữ liệu kèm theo.`);
  }
  return question;
}

/** Parse a small, formula-free .xlsx workbook into validated questions. */
export async function parseQuestionExcel(file: File, mode: QuestionMode, subject?: string): Promise<LearningQuestion[]> {
  if (mode !== 'questions' && mode !== 'game') throw new Error('Chế độ câu hỏi không hợp lệ.');
  if (subject !== undefined && !validSubject(subject)) throw new Error('Nhập tên môn học từ 1 đến 80 ký tự.');
  const normalizedSubject = subject === undefined ? '' : normalizeSubject(subject);
  if (!/\.xlsx$/i.test(file.name) || !file.size || file.size > 2 * 1024 * 1024) {
    throw new Error('Chọn tệp .xlsx tối đa 2 MiB; không dùng tệp có macro.');
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b || bytes[2] !== 0x03 || bytes[3] !== 0x04) {
    throw new Error('Tệp không phải bảng tính .xlsx hợp lệ.');
  }
  checkZipEntries(bytes);
  const xlsx = await import('xlsx');
  let workbook: import('xlsx').WorkBook;
  try { workbook = xlsx.read(bytes, { type: 'array', WTF: true }); }
  catch { throw new Error('Không đọc được tệp .xlsx. Vui lòng dùng mẫu tải từ trang này.'); }
  for (const sheet of Object.values(workbook.Sheets)) {
    for (const cell of Object.values(sheet)) {
      if (cell && typeof cell === 'object' && 'f' in cell) throw new Error('Bảng tính không được chứa công thức.');
    }
  }
  const sheet = workbook.Sheets['Questions'] ?? workbook.Sheets['Câu hỏi'] ?? workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) throw new Error('Không tìm thấy trang câu hỏi trong bảng tính.');
  const range = sheet['!ref'] ? xlsx.utils.decode_range(sheet['!ref']) : null;
  if (range && range.e.r > 100) {
    throw new Error('Mỗi tệp chỉ được tối đa 100 dòng câu hỏi (dòng 2–101).');
  }
  if (range && (range.s.r !== 0 || range.s.c !== 0)) throw new Error('Tiêu đề cột phải bắt đầu ở ô A1.');
  const rows = xlsx.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '', blankrows: true, raw: false });
  if (rows.length < 2) throw new Error('Bảng tính chưa có câu hỏi.');
  const actual = (rows[0] ?? []).map(textCell);
  if (HEADERS.some((header, index) => actual[index] !== header)) {
    throw new Error(`Dòng 1: tiêu đề cột phải là ${HEADERS.join(', ')}.`);
  }
  if (actual[5] && actual[5] !== DIFFICULTY_HEADER) {
    throw new Error(`Dòng 1: cột F phải là ${DIFFICULTY_HEADER}.`);
  }
  Object.values(METADATA).forEach((header, index) => {
    if (actual[index + 6] && actual[index + 6] !== header) throw new Error(`Dòng 1: cột ${index + 7} phải là ${header}.`);
  });
  const nonempty = rows.slice(1).map((row, index) => ({ row, number: index + 2 }))
    .filter(({ row }) => row.some(value => textCell(value)));
  if (!nonempty.length) throw new Error('Bảng tính chưa có câu hỏi.');
  if (nonempty.length > 100) throw new Error('Mỗi tệp chỉ được tối đa 100 câu hỏi.');
  // Keep legacy IDs stable; the same workbook in another subject is a distinct import.
  const subjectBytes = new TextEncoder().encode(normalizedSubject ? `${normalizedSubject.toLocaleLowerCase('vi')}\0` : '');
  const identity = new Uint8Array(subjectBytes.length + bytes.length);
  identity.set(subjectBytes);
  identity.set(bytes, subjectBytes.length);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', identity));
  const fingerprint = Array.from(digest.slice(0, 16), byte => byte.toString(16).padStart(2, '0')).join('');
  return nonempty.map(({ row, number }) => {
    if (!actual[5] && textCell(row[5])) throw new Error(`Dòng ${number}: cần tiêu đề cột ${DIFFICULTY_HEADER} ở ô F1.`);
    Object.values(METADATA).forEach((header, index) => {
      if (!actual[index + 6] && textCell(row[index + 6])) throw new Error(`Dòng ${number}: cần tiêu đề cột ${header}.`);
    });
    if (row.slice(11).some(value => textCell(value))) throw new Error(`Dòng ${number}: chỉ hỗ trợ các cột A–K theo mẫu.`);
    return { ...parseRow(row, number, mode, `q-${fingerprint}-${number}`),
      ...(normalizedSubject ? { subject: normalizedSubject } : {}) };
  });
}

/** Download a real XLSX workbook with a small example and instructions. */
export async function downloadQuestionTemplate(mode: QuestionMode): Promise<void> {
  if (mode !== 'questions' && mode !== 'game') throw new Error('Chế độ câu hỏi không hợp lệ.');
  const xlsx = await import('xlsx');
  const workbook = xlsx.utils.book_new();
  const instructions = [
    ['Mẫu câu hỏi', mode === 'questions' ? 'Ôn tập' : 'Trò chơi'],
    ['Cột', 'Loại câu hỏi | Câu hỏi | Lựa chọn | Đáp án | Giải thích | Độ khó'],
    ['Độ khó', 'Số nguyên từ 1 đến 5; để trống thì mặc định là 1.'],
    ['Môn học', 'Chọn hoặc nhập môn học trên trang giáo viên trước khi chọn tệp. Môn học áp dụng cho toàn bộ câu trong tệp.'],
    ['Cách tách mục', 'Dùng dấu | giữa các lựa chọn hoặc đáp án; không đặt | trong một mục.'],
    ['single', 'Đáp án là một lựa chọn.'], ['multiple', 'Đáp án là các lựa chọn đúng, cách nhau bằng |.'],
    ['yesno', 'Để trống lựa chọn; đáp án ghi Đúng hoặc Sai.'],
    ['order', 'Đáp án liệt kê toàn bộ lựa chọn theo thứ tự đúng.'],
    ['match', 'Lựa chọn bên trái và đáp án bên phải cùng vị trí tạo thành một cặp.'],
    ['fill', 'Để trống lựa chọn; đáp án là các cách viết được chấp nhận.'],
    ['essay', 'Chỉ dành cho bộ câu hỏi: để trống lựa chọn, ghi một đáp án tham khảo đầy đủ. Học sinh tự so sánh sau khi nộp; không chấm đúng/sai.'],
    ['Nhãn tùy chọn', 'G: Lớp; H: Chương; I: Chủ đề; J: Nguồn; K: Dữ liệu kèm theo. Tệp cũ vẫn dùng được.'],
    ['Giới hạn', 'Tối đa 100 câu, 2 MiB. Không dùng công thức hoặc macro.'],
  ];
  xlsx.utils.book_append_sheet(workbook, xlsx.utils.aoa_to_sheet(instructions), 'Hướng dẫn');
  const examples = [
    ['single', 'Mặt trời mọc ở hướng nào?', 'Đông|Tây|Nam|Bắc', 'Đông', 'Mặt trời mọc ở hướng Đông.'],
    ['multiple', 'Chọn hai hướng chính.', 'Đông|Tây|Trên|Dưới', 'Đông|Tây', 'Đông và Tây là hướng chính.'],
    ['yesno', 'Bản đồ giúp tìm vị trí.', '', 'Đúng', 'Bản đồ thể hiện vị trí và phương hướng.'],
    ['essay', 'Nêu hai vai trò của bản đồ trong đời sống.', '', 'Bản đồ giúp xác định vị trí và lựa chọn đường đi phù hợp.', 'Đọc đáp án để tự đối chiếu với bài làm.'],
    ['order', 'Xếp các số tăng dần.', '2|1|3', '1|2|3', 'Tăng dần từ nhỏ đến lớn.'],
    ['match', 'Ghép các chữ với số.', 'Một|Hai', '1|2', 'Mỗi mục cùng vị trí là một cặp.'],
    ['fill', 'Điền hướng mặt trời mọc: ___.', '', 'Đông|hướng Đông', 'Mặt trời mọc ở hướng Đông.'],
  ];
  const allowed = mode === 'questions' ? examples.slice(0, 4) : examples.filter(row => row[0] !== 'essay');
  xlsx.utils.book_append_sheet(workbook, xlsx.utils.aoa_to_sheet([[...HEADERS, DIFFICULTY_HEADER, ...Object.values(METADATA)],
    ...allowed.map((row, index) => [...row, index % 5 + 1])]), 'Questions');
  const bytes = xlsx.write(workbook, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = mode === 'questions' ? 'mau-cau-hoi-on-tap.xlsx' : 'mau-cau-hoi-tro-choi.xlsx';
    document.body.append(link);
    link.click();
    link.remove();
  } finally { URL.revokeObjectURL(url); }
}
