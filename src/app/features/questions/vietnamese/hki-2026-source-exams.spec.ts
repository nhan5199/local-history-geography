import { HKI_2026_SOURCE_EXAMS } from './hki-2026-source-exams';
import { getPracticeExam, objectiveMaximum, pointsFor, PRACTICE_CATALOG } from './vietnamese-exams';
describe('30-de TV5 source gated release',()=>{
 const exams=HKI_2026_SOURCE_EXAMS;
 const numbers=[1,4,7,9,11,12,13,16,24,25,29];
 it('includes only existing-type candidates and preserves the separate source scores',()=>{
  expect(exams.map(e=>Number(e.id.slice(-2)))).toEqual(numbers);
  expect(exams.reduce((n,e)=>n+e.questions.length,0)).toBe(113);
  for(const e of exams){
   expect(e.questions.reduce((n,q)=>n+q.points,0)).toBe(7);
   expect(e.writingPoints).toBe(10);expect(e.writing?.length).toBe(2);expect(e.writingSolutions?.length).toBe(2);
   expect(e.durationMinutes).toBeNull();expect(e.scoringNote).toContain('3 điểm');
   expect(getPracticeExam(e.id)).toBe(e);
   expect(PRACTICE_CATALOG.find(x=>x.id===e.id)?.title).toContain('Đề số '+e.id.slice(-2));
   expect(e.questions.reduce((n,q)=>n+pointsFor(q,q.items.map(i=>i.answer)),0)).toBe(objectiveMaximum(e));
   expect(e.questions.reduce((n,q)=>n+pointsFor(q,[]),0)).toBe(0);
  }
 });
 it('allows shared destination pairs and correct whole conjunction pairs',()=>{
  const e=exams.find(e=>e.id.endsWith('-09'))!;
  const match=e.questions.find(q=>q.number===5)!;expect(match.items[2].answer).toBe(match.items[3].answer);
  expect(pointsFor(match,match.items.map(i=>i.answer))).toBe(1);
  const q=e.questions.find(q=>q.number===8)!;expect(pointsFor(q,['Tuy, nhưng','Nếu, thì'])).toBe(.5);
  expect(pointsFor(q,['Tuy','Nếu, thì'])).toBe(.25);
  expect(pointsFor(q,['Tuy nhưng','Nếu; thì'])).toBe(.5);
 });
 it('preserves word emphasis, manual equivalent answers, and the source-specific multiple per-word rubric',()=>{
  expect(exams[0].questions.find(q=>q.number===8)!.items[0].prompt).toContain('**đầu**');
  expect(exams.find(e=>e.id.endsWith('-13'))!.questions.find(q=>q.number===9)!.kind).toBe('free');
  for(const n of ['24','29']){
   const q=exams.find(e=>e.id.endsWith('-'+n))!.questions.find(q=>q.number===9)!;
   const a=q.items[0].answer,b=q.items[1].answer,wrong=q.items[0].options!.find(x=>x!==a&&x!==b)!;
   expect(pointsFor(q,[a,b])).toBe(.5);expect(pointsFor(q,[a,wrong])).toBe(.25);expect(pointsFor(q,[wrong])).toBe(0);expect(pointsFor(q,[a,a])).toBe(.25);
  }
 });
});
