// Source IDs, answer order, explanations and attribution do not identify a new
// question. Keep supplied data distinct: the same prompt with another table is
// a different exercise. Preserve Vietnamese accents (NFC only).
const normalize = value => value.normalize('NFC').toLowerCase().replace(/\s+/gu, ' ').trim();

export function questionContentKey(question) {
  return JSON.stringify([
    normalize(question.prompt).replace(/[.!?]+$/u, ''), normalize(question.context ?? ''),
  ]);
}

/** Stable first occurrence; never mutates the source bank or its records. */
export function uniqueQuestionContent(questions) {
  const seen = new Set();
  return questions.filter(question => {
    const key = questionContentKey(question);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function requireUniqueQuestionContent(questions) {
  const seen = new Map();
  questions.forEach((question, index) => {
    const key = questionContentKey(question);
    if (seen.has(key)) {
      throw new Error(`Câu ${index + 1} trùng nội dung với câu ${seen.get(key) + 1}. Mỗi đề chỉ được có một bản của mỗi câu hỏi.`);
    }
    seen.set(key, index);
  });
}
