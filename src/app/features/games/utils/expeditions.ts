import type { LearningQuestion, QuestionSet } from '../../../core/firebase/question.models';

export const HEADINGS = ['Bắc', 'Đông', 'Nam', 'Tây'];
const COMPASS = 'La bàn Milo';
const MEMORY = 'Ba lô trí nhớ';

/** Optional game layouts using the teacher workbook's existing topic + context columns.
 * Keep conventional choices available when a set lacks the layout metadata. */
export function expedition(q: LearningQuestion | undefined | null): 'compass' | 'memory' | null {
  if (q?.type === 'single' && q.topic === COMPASS && q.context && HEADINGS.includes(q.context)
      && q.options.length === 4 && HEADINGS.every(d => q.options.includes(d))) return 'compass';
  if (q?.type === 'multiple' && q.topic === MEMORY && q.answers.length > 0
      && q.answers.length < q.options.length) return 'memory';
  return null;
}

function turn(id: number, start: string, prompt: string, end: string, explanation: string): LearningQuestion {
  return { id: 'compass-' + id, topic: COMPASS, type: 'single', context: start, difficulty: id,
    prompt, options: [...HEADINGS], answers: [end], explanation };
}

function pack(id: number, prompt: string, options: string, answers: string, explanation: string): LearningQuestion {
  return { id: 'pack-' + id, topic: MEMORY, type: 'multiple', difficulty: id, prompt,
    options: options.split('|'), answers: answers.split('|'), explanation };
}

export const EXPEDITIONS: QuestionSet[] = [
  {
    id: 'milo-compass', title: COMPASS, mode: 'game', createdAt: 0, createdBy: 'Dữ liệu minh họa',
    questions: [
      turn(1, 'Bắc', 'Từ hướng Bắc, rẽ phải để tới bến đò.', 'Đông', 'Bên phải của Milo khi nhìn về Bắc là Đông.'),
      turn(2, 'Tây', 'Từ hướng Tây, rẽ trái để tới vườn bưởi.', 'Nam', 'Khi nhìn về Tây, bên trái là Nam.'),
      turn(3, 'Đông', 'Từ hướng Đông, quay nửa vòng để về trại.', 'Tây', 'Nửa vòng là hai lần rẽ. Tây đối diện với Đông.'),
      turn(4, 'Nam', 'Từ hướng Nam, rẽ trái hai lần để lên đồi.', 'Bắc', 'Rẽ trái lần đầu tới Đông, thêm một lần tới Bắc.'),
    ],
  },
  {
    id: 'milo-memory', title: MEMORY, mode: 'game', createdAt: 0, createdBy: 'Dữ liệu minh họa',
    questions: [
      pack(1, 'Milo mang gì khi đi bộ trong rừng?', 'Bình nước|Mũ|Diều|Trống', 'Bình nước|Mũ', 'Bình nước để uống, mũ để che nắng.'),
      pack(2, 'Milo mang gì để tìm đường về trại?', 'La bàn|Bản đồ|Bóng|Kẹo|Kính lúp', 'La bàn|Bản đồ', 'La bàn chỉ hướng, bản đồ giúp tìm đường.'),
      pack(3, 'Milo mang gì để vẽ cảnh hồ Trị An?', 'Giấy|Bút chì|Hộp màu|Còi|Dây nhảy|Vợt', 'Giấy|Bút chì|Hộp màu', 'Milo phác nét bằng bút chì rồi tô màu trên giấy.'),
      pack(4, 'Milo mang gì để quan sát chim ở rừng Cát Tiên?', 'Ống nhòm|Sổ tay|Bút chì|Bình nước|Chuông|Diều|Bóng|Đàn', 'Ống nhòm|Sổ tay|Bút chì|Bình nước', 'Đứng xa, giữ yên lặng và ghi lại những gì em thấy.'),
    ],
  },
];
