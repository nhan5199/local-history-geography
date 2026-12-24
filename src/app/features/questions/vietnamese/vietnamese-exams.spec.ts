import { VIETNAMESE_EXAMS, objectiveMaximum, pointsFor } from './vietnamese-exams';

describe('Tiếng Việt 5: source and objective scoring', () => {
  const [triAn, ngay, sacMau] = VIETNAMESE_EXAMS;
  const question = (exam: typeof triAn, n: number) => exam.questions.find(q => q.number === n)!;
  it('keeps 12 reading questions, eight source points and the correct objective maxima', () => {
    expect(VIETNAMESE_EXAMS.map(exam => exam.questions.length)).toEqual([12, 12, 12]);
    expect(VIETNAMESE_EXAMS.map(exam => exam.questions.reduce((sum,q)=>sum+q.points,0))).toEqual([8,8,8]);
    expect(VIETNAMESE_EXAMS.map(objectiveMaximum)).toEqual([2.5,4,5]);
  });
  it('keeps both matching source orders and right choices, allowing independent partial scoring', () => {
    const q=question(triAn,2); const q2=question(sacMau,1);
    expect(q.kind).toBe('match');expect(q2.kind).toBe('match');
    expect(q.items.map(i=>i.prompt)).toEqual(['1. Những hòn đảo nhỏ','2. Ông mặt trời']);
    expect(q.items[0].options).toEqual(['a. Một quả cầu lửa','b. Những chú rùa khổng lồ đang say ngủ']);
    expect(q2.items[0].options?.length).toBe(4);
    expect(pointsFor(q,[q.items[0].answer,''])).toBe(.25);expect(pointsFor(q,[q.items[0].answer,q.items[1].answer])).toBe(.5);
    expect(pointsFor(q,[])).toBe(0);
  });
  it('uses full matrix labels for true/false and classification', () => {
    for (const q of [question(triAn,3),question(sacMau,4)]) {
      expect(q.kind).toBe('matrix');expect(q.items.every(i=>i.options?.join('/')==='Đúng/Sai')).toBe(true);
      expect(pointsFor(q,['Đúng','Sai'])).toBe(.5);expect(pointsFor(q,['Đúng','Đúng'])).toBe(.25);
    }
    const q=question(sacMau,11);expect(q.kind).toBe('matrix');expect(q.items.every(i=>i.prompt.includes('**mắt**'))).toBe(true);
    expect(q.items[0].options).toEqual(['Nghĩa gốc','Nghĩa chuyển']);
    expect(pointsFor(q,['Nghĩa gốc','Nghĩa chuyển','Nghĩa gốc','Nghĩa chuyển'])).toBe(1);
  });
  it('keeps original unordered positions, confirms exact rank scores and awards no untouched points', () => {
    const q=question(sacMau,3); expect(q.kind).toBe('order');expect(q.items.map(i=>i.answer)).toEqual(['2','1','4','3']);
    expect(pointsFor(q,[])).toBe(0);expect(pointsFor(q,['2','1','3','4'])).toBe(.5);expect(pointsFor(q,['2','1','4','3'])).toBe(1);
  });
  it('has visible radio word options in exact source order and independent quarter points for Q9', () => {
    const q=question(sacMau,9);expect(q.kind).toBe('word-choice');expect(q.items.map(i=>i.options)).toEqual([
      ['lá cờ','khăn quàng','trang giấy','rực rỡ'],['yên tĩnh','bát ngát','cao vợi','đồng bằng']]);
    expect(pointsFor(q,['rực rỡ','đồng bằng'])).toBe(.5);expect(pointsFor(q,['rực rỡ','yên tĩnh'])).toBe(.25);
    expect(pointsFor(q,[])).toBe(0);
  });
});
