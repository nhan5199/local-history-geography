import { readFile, writeFile } from 'node:fs/promises';

const lessons = JSON.parse(await readFile('content/lessons.json', 'utf8'));
await writeFile('src/app/features/lessons/data/curriculum-lessons.ts',
  `// Generated from content/lessons.json by scripts/prepare-curriculum.mjs.\nimport type { Lesson } from '../models/lesson';\n\nexport const CURRICULUM_LESSONS: Lesson[] = ${JSON.stringify(lessons, null, 2)};\n`);
const assets = [2, 3, 4, 5].map(grade => ({
  id: `dong-nai-grade-${grade}`, kind: 'book',
  file: grade === 2 ? 'content/books/dong-nai-grade-2.pdf' : `content/sources/grade-${grade}.pdf`,
  contentType: 'application/pdf', maxBytes: 10 * 1024 * 1024,
  title: `Giáo dục địa phương Đồng Nai · Lớp ${grade}`,
  description: grade === 2
    ? 'Bản đọc dàn lại từ bản nộp Word 18.8.2026; vị trí hình và số trang khác bản gốc. Tên địa danh theo nguồn, chưa xác nhận là tên hiện hành.'
    : 'Bản tài liệu nguồn do chủ sở hữu cung cấp. Địa giới và số liệu theo thời điểm biên soạn; cần đối chiếu khi học về hiện nay.',
  attribution: grade === 2 ? 'Bản nộp GDĐP lớp 2 ngày 18.8.2026; giữ nguồn ảnh trong nội dung. Bản gốc lưu ở kho nguồn.'
    : 'UBND tỉnh Đồng Nai · Sở Giáo dục và Đào tạo. Tác giả, nguồn ảnh và thông tin phê duyệt (nếu có) giữ nguyên trong PDF.',
  source: 'owner-supplied-curriculum-2026-11',
}));
for (const [id, title] of [['dong-nai-discovery', 'Những chuyến khám phá Đồng Nai'], ['dong-nai-crafts', 'Đôi tay khéo léo của quê hương']]) {
  assets.push({ id, kind: 'book', file: `content/books/${id}.pdf`, contentType: 'application/pdf', maxBytes: 10 * 1024 * 1024,
    title, description: 'Sách hoạt động 8 trang: đọc, quan sát, sáng tạo và ôn tập. Website biên soạn từ tài liệu lớp 2–5; không phải sách giáo khoa được phê duyệt.',
    attribution: 'Website Khám phá Đồng Nai. Nguồn và vị trí bài đọc ghi trong từng chương; tài liệu gốc do chủ sở hữu cung cấp.', source: 'website-curriculum-adaptation-2026-11' });
}
await writeFile('content/books/manifest.json', JSON.stringify(assets, null, 2) + '\n');
console.log(`Prepared ${lessons.length} lessons and ${assets.length} book records.`);
