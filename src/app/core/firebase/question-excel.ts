import { GAME_TYPES, REVIEW_TYPES, supportedQuestion } from './question.models';
import type { LearningQuestion, QuestionType } from './question.models';
import type { QuestionMode } from './question-library.service';
import { validateLearningQuestion } from './question-library.service';
import { normalizeSubject, validSubject } from './question-subjects';

const HEADERS = ['Loại câu hỏi', 'Câu hỏi', 'Lựa chọn', 'Đáp án', 'Giải thích'] as const;
const DIFFICULTY_HEADER = 'Độ khó';
const METADATA = { grade: 'Lớp', chapter: 'Chương', topic: 'Chủ đề', source: 'Nguồn', context: 'Dữ liệu kèm theo' } as const;
const TYPE_ALIASES: Record<string, QuestionType> = {
  single: 'single', multiple: 'multiple', yesno: 'yesno', order: 'order', match: 'match', fill: 'fill', essay: 'essay',
  'một đáp án': 'single', 'nhiều đáp án': 'multiple', 'đúng sai': 'yesno',
  'sắp xếp': 'order', 'ghép cặp': 'match', 'điền từ': 'fill',
  'tự luận': 'essay', grid: 'grid', 'bản đồ': 'grid', group: 'group', 'phân nhóm': 'group',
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
  if (!supportedQuestion(type, mode)) {
    throw new Error(`Dòng ${number}: loại câu hỏi không phù hợp. Dùng ${(mode === 'questions' ? REVIEW_TYPES : GAME_TYPES).join(', ')}.`);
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
      grid: 'cần đúng 9 tên địa điểm khác nhau (tối đa 40 ký tự mỗi tên) và 1 đáp án trùng tên một ô.',
      group: 'ghi 2 tên nhóm (tối đa 48 ký tự mỗi tên) rồi 2–8 mục, không trùng. Mỗi mục cần 1 tên nhóm theo thứ tự.',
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

export type TemplateVariant = 'standard' | 'themed' | 'tran-bien';

const TRAN_BIEN = {
  title: 'Văn Miếu Trấn Biên qua bốn mốc',
  notes: [
    ['Môn gợi ý', 'Lịch sử và Địa lí. Đây là bài tham khảo, không gắn với lớp cụ thể.'],
    ['Tìm trên bản đồ', 'Ở trang Bản đồ, tìm “Văn miếu Trấn Biên” để xem địa điểm trước khi làm bài.'],
    ['Xếp hạng di tích', 'Quyết định 2894/QĐ-BVHTTDL ngày 18/08/2016. Xem mục 1.5 trong danh mục bên dưới.'],
    ['Nguồn · 1715', 'https://dongnai.gov.vn/vi/news/chuong-trinh-ke-hoach-phat-trien-ktxh/dau-an-lich-su-van-hoa-bien-hoa-dong-nai-6501.html'],
    ['Nguồn · Phục dựng', 'https://dongnai.gov.vn/vi/news/van-hoa-dong-nai/cham-vao-tram-nam-12081.html'],
    ['Danh mục di tích', 'https://dongnai.gov.vn/uploads/binhphuoc/news/2026_01/pl-phan-cap.pdf#page=1'],
  ],
  rows: [
    ['Văn Miếu Trấn Biên được xây lần đầu vào năm nào?', '2002|1715|2016|1998', '1715',
      'Năm 1715 là mốc xây dựng đầu tiên. Năm 1998 là lúc bắt đầu dựng lại.', 1,
      'Trên bản đồ Đồng Nai, em thấy Văn Miếu Trấn Biên được dựng lần đầu năm 1715.'],
    ['Giai đoạn phục dựng đầu tiên được khánh thành vào năm nào?', '2002|2016|1998|1715', '2002',
      'Năm 1998 là lúc khởi công. Bốn năm sau, năm 2002, giai đoạn đầu được khánh thành.', 2,
      'Năm 1998, Văn Miếu Trấn Biên bắt đầu được dựng lại. Bốn năm sau, lễ khánh thành giai đoạn đầu diễn ra.'],
    ['Văn Miếu Trấn Biên được xếp hạng di tích lịch sử cấp quốc gia vào năm nào?', '1998|2002|1715|2016', '2016',
      'Từ năm 2002, em đếm thêm 10 năm đến 2012 rồi thêm 4 năm đến 2016.', 3,
      'Năm 2002, giai đoạn phục dựng đầu tiên được khánh thành. Mười bốn năm sau, Văn Miếu được xếp hạng di tích cấp quốc gia.'],
  ],
};

// The shared parser also supports offline activities. Bank and set rules currently
// accept only seven types. Reject the entire workbook before previewing a write.
export async function parseTeacherWorkbook(file: File, mode: QuestionMode, subject?: string): Promise<LearningQuestion[]> {
  const questions = await parseQuestionExcel(file, mode, subject);
  if (questions.some(q => q.type === 'grid' || q.type === 'group')) {
    throw new Error('Ngân hàng chưa hỗ trợ Bản đồ và Phân nhóm. Hãy tải mẫu hiện tại và chọn lại tệp.');
  }
  return questions;
}

/** Download a real XLSX workbook with a small example and instructions. */
export async function downloadQuestionTemplate(mode: QuestionMode, variant: TemplateVariant = 'standard'): Promise<void> {
  if (mode !== 'questions' && mode !== 'game') throw new Error('Chế độ câu hỏi không hợp lệ.');
  const xlsx = await import('xlsx');
  const workbook = xlsx.utils.book_new();
  const gameSample = mode === 'game' && variant === 'themed';
  const tranBien = mode === 'questions' && variant === 'tran-bien';
  const timeline = mode === 'questions' && variant !== 'standard';
  const instructions = [
    ['Mẫu Excel', tranBien ? TRAN_BIEN.title : timeline ? 'Ôn tập · Trục thời gian' : mode === 'questions' ? 'Câu hỏi ôn tập' : gameSample ? 'Trò chơi · La bàn và Ba lô' : 'Trò chơi'],
    ...(tranBien ? TRAN_BIEN.notes : []),
    ['1. Soạn bài', tranBien ? 'Dùng ngay ba câu hoặc sửa nội dung trong trang Questions. Giữ nguyên dòng tiêu đề.' : 'Trong trang Questions, giữ nguyên dòng 1. Thay các ví dụ từ dòng 2 và xóa các dòng mẫu không dùng.'],
    ['2. Nhập tệp', 'Chọn đúng loại nội dung và môn học ở Góc giáo viên, chọn tệp .xlsx rồi kiểm tra bản xem trước.'],
    ['3. Lưu bài', tranBien ? 'Để tạo bài, chọn “Lưu vào ngân hàng và tạo bài cho học sinh”. Đặt tên bài như ô B1.' : 'Chọn lưu vào ngân hàng hoặc lưu và tạo bài. Chỉ tạo bài khi muốn học sinh nhìn thấy.'],
    ['Các cột A–F', 'Loại câu hỏi | Câu hỏi | Lựa chọn | Đáp án | Giải thích | Độ khó'],
    ['Độ khó', 'Số nguyên từ 1 đến 5; để trống thì mặc định là 1.'],
    ['Cách tách mục', 'Dùng dấu | giữa các lựa chọn hoặc đáp án; không đặt | trong một mục.'],
    ['single', 'Cột D: chép đúng tên một lựa chọn ở C, không ghi chữ A, B, C thay cho đáp án.'],
    ['multiple', 'Cột D: chép từng lựa chọn đúng, cách nhau bằng |. Mỗi lựa chọn chỉ ghi một lần.'],
    ['yesno', 'Để trống lựa chọn; đáp án ghi Đúng hoặc Sai.'],
    ...(mode === 'questions' ? [
      ...(timeline ? [
        ['Trục thời gian', 'Cột A: single. Cột I: Trục thời gian. Cột K: câu chuyện hoặc gợi ý cho học sinh.'],
        ['Chọn năm', 'Cột C: 4 năm khác nhau từ 1000 đến 9999, cách nhau bằng |. Cột D: một năm trong số đó.'],
        ['Thứ tự', 'Các năm tự xếp từ sớm đến muộn, không theo tỉ lệ. Dùng năm khác định dạng sẽ về dạng một đáp án.'],
      ] : []),
      ['essay', 'Để trống lựa chọn. Ghi bài tham khảo để em tự đối chiếu, không tính điểm.'],
    ] : [
      ['order', 'Đáp án liệt kê toàn bộ lựa chọn theo thứ tự đúng.'],
      ['match', 'Lựa chọn bên trái và đáp án bên phải cùng vị trí tạo thành một cặp.'],
      ['fill', 'Để trống lựa chọn; đáp án là các cách viết được chấp nhận.'],
      ['La bàn Milo', 'Cột I: La bàn Milo. Cột K: hướng ban đầu (Bắc, Đông, Nam hoặc Tây). Dùng single và đủ 4 hướng.'],
      ['Ba lô trí nhớ', 'Cột I: Ba lô trí nhớ. Để trống K. Dùng multiple, gồm vật cần nhớ và ít nhất 1 vật gây nhiễu.'],
    ]),
    ['Nhãn tùy chọn', 'G: Lớp; H: Chương; I: Chủ đề; J: Nguồn; K: Dữ liệu kèm theo. Tệp cũ vẫn dùng được.'],
    ['Giới hạn', 'Tối đa 100 câu, 2 MiB. Không dùng công thức hoặc macro.'],
  ];
  const guide = xlsx.utils.aoa_to_sheet(instructions);
  guide['!cols'] = [{ wch: 24 }, { wch: Math.max(...instructions.map(row => row[1].length)) + 12 }];
  const examples = [
    ['single', 'Mặt trời mọc ở hướng nào?', 'Đông|Tây|Nam|Bắc', 'Đông', 'Mặt trời mọc ở hướng Đông.'],
    ['multiple', 'Chọn hai hướng nằm trên trục đông – tây.', 'Đông|Tây|Nam|Bắc', 'Đông|Tây', 'Đông và Tây nằm trên cùng một trục.'],
    ['yesno', 'Bản đồ giúp tìm vị trí.', '', 'Đúng', 'Bản đồ thể hiện vị trí và phương hướng.'],
    ['order', 'Xếp các mốc từ sớm đến muộn.', '2000|1980|2020', '1980|2000|2020', 'Năm nhỏ hơn xuất hiện trước.'],
    ['match', 'Ghép mỗi hướng với hướng đối diện.', 'Đông|Bắc', 'Tây|Nam', 'Đông đối diện Tây, Bắc đối diện Nam.'],
    ['fill', 'Điền hướng mặt trời mọc: ___.', '', 'Đông|hướng Đông', 'Mặt trời mọc ở hướng Đông.'],
  ];
  const samples = [
    ['single', 'Em có thể dùng bản đồ để làm gì?', 'Tìm đường|Xác định vị trí|Cả 2 phương án trên', 'Cả 2 phương án trên', 'Bản đồ giúp ta biết vị trí và tìm đường.', 1],
    ['multiple', 'Chọn hai hướng đối diện nhau trên trục ngang.', 'Đông|Nam|Tây|Bắc', 'Đông|Tây', 'Phía đông đối diện phía tây.', 2],
    ['yesno', 'Trên sơ đồ có hướng bắc ở trên, phía nam ở bên trái.', '', 'Sai', 'Phía nam ở dưới.', 1],
    ['essay', 'Em sẽ vẽ kí hiệu gì cho trường học? Vì sao?', '', 'Em vẽ quyển sách vì ở trường em học đọc.', 'Em có thể chọn một kí hiệu dễ nhớ khác.', 3],
  ];
  const timelineRows = tranBien ? TRAN_BIEN.rows : [
    ['Trường mở thư viện vào năm nào?', '2015|2005|2010|2000', '2005', 'Nhật kí ghi thư viện mở năm 2005.', 1, 'Năm 2000, trường đón lớp đầu tiên. Năm 2005, thư viện mở cửa.'],
    ['Cây phượng được trồng vào năm nào?', '2010|2000|2015|2005', '2010', 'Sau năm 2005 đúng 5 năm là năm 2010.', 2, 'Thư viện mở năm 2005. Năm năm sau, cả lớp trồng một cây phượng.'],
    ['Trường mở vườn đọc vào năm nào?', '2010|2020|2015|2005', '2015', 'Cây trồng năm 2010. Khi cây được 5 tuổi thì đã là năm 2015.', 3, 'Năm 2020, cây phượng tròn 10 tuổi. Vườn đọc mở khi cây vừa tròn 5 tuổi.'],
  ];
  const allowed = timeline
    ? timelineRows.map(([prompt, options, answer, explanation, level, story]) =>
      ['single', prompt, options, answer, explanation, level, tranBien ? '' : '4', tranBien ? TRAN_BIEN.title : 'Trường em',
        'Trục thời gian', tranBien ? 'Cổng thông tin Đồng Nai' : 'Mẫu giả định', story])
    : mode === 'questions'
    ? samples.map(row => [...row, '4', 'Quê hương em', 'Đọc sơ đồ', 'Mẫu tự soạn'])
    : gameSample
      ? (await import('../../features/games/utils/expeditions')).EXPEDITIONS.flatMap(set => set.questions.map(q =>
        [q.type, q.prompt, q.options.join('|'), q.answers.join('|'), q.explanation, q.difficulty, '', '', q.topic, '', q.context ?? '']))
      : examples.map((row, index) => [...row, [1, 2, 1, 3, 2, 2][index], '4', '', 'Cùng khám phá', 'Mẫu tự soạn']);
  const sheet = xlsx.utils.aoa_to_sheet([[...HEADERS, DIFFICULTY_HEADER, ...Object.values(METADATA)], ...allowed]);
  const widths = [14, 50, 40, 40, 48, 11, 9, 23, 22, 19, 28];
  sheet['!cols'] = widths.map((width, col) => ({
    wch: Math.max(width, ...allowed.map(row => String(row[col] ?? '').length + 6)),
  }));
  xlsx.utils.book_append_sheet(workbook, sheet, 'Questions');
  xlsx.utils.book_append_sheet(workbook, guide, 'Hướng dẫn');
  const bytes = xlsx.write(workbook, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = tranBien ? 'van-mieu-tran-bien-qua-bon-moc.xlsx' : timeline ? 'mau-truc-thoi-gian.xlsx' : mode === 'questions' ? 'mau-cau-hoi-on-tap.xlsx' : gameSample ? 'mau-tro-choi-milo.xlsx' : 'mau-cau-hoi-tro-choi.xlsx';
    document.body.append(link);
    link.click();
    link.remove();
  } finally { URL.revokeObjectURL(url); }
}
