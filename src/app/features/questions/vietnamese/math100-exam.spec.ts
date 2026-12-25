import { describe,it,expect } from 'vitest';
import { MATH100_EXAM } from './math100-exam';
import { getPracticeExam,pointsFor,objectiveMaximum } from './vietnamese-exams';
import { examMathParts } from '../math-input/exam-math-text';
describe('100-question source math bank',()=>{
 it('retains contiguous numbering, categories, all 25 distinct source images and original 94 fraction markers',()=>{
  expect(getPracticeExam(MATH100_EXAM.id)).toBe(MATH100_EXAM);
  expect(MATH100_EXAM.questions.map(q=>q.number)).toEqual(Array.from({length:100},(_,i)=>i+1));
  expect(MATH100_EXAM.questions.length).toBe(100);
  expect(MATH100_EXAM.questions.filter(q=>q.kind==='free').length).toBe(7);
  expect(new Set(MATH100_EXAM.questions.flatMap(q=>q.figures?.map(f=>f.src)??[])).size).toBe(25);
  let fractionCount=0;
  for(const q of MATH100_EXAM.questions){fractionCount+=examMathParts(q.prompt).filter(x=>x.kind==='fraction').length;
    fractionCount+=q.items.flatMap(i=>examMathParts(i.prompt).filter(x=>x.kind==='fraction')).length;
    // Match options are shared across items; count each visible distinct option once per group.
    if(q.kind==='single'||q.kind==='multiple'||q.kind==='match')fractionCount+=(q.items[0]?.options??[]).flatMap(x=>examMathParts(x)).filter(p=>p.kind==='fraction').length;
    else fractionCount+=q.items.flatMap(i=>(i.options??[]).flatMap(x=>examMathParts(x))).filter(p=>p.kind==='fraction').length;
  }
  expect(fractionCount).toBe(94);
 });
 it('grades all objective questions through exact keyed values and leaves 7 written solutions for self-review',()=>{
   expect(objectiveMaximum(MATH100_EXAM)).toBe(93);
   let score=0;
   for(const q of MATH100_EXAM.questions){const answers=q.items.map(x=>x.answer);for(const i of q.items)if(i.options)expect(i.options).toContain(i.answer);const s=pointsFor(q,answers);expect(s).toBe(q.kind==='free'?0:1);score+=s;expect(pointsFor(q,[])).toBe(0);}
   expect(score).toBe(93);
   expect(MATH100_EXAM.questions[8].items[0].answer).toContain('C.');
 });
 it('retains two independent Q38 choices, all comparison rows and unique matching pairs',()=>{
  expect(MATH100_EXAM.questions[37].items.length).toBe(2);
  expect(MATH100_EXAM.questions[37].items.map(i=>i.answer)).toEqual(['B. 18,84 dm','C. 28,26 dm²']);
  const match=MATH100_EXAM.questions.filter(q=>q.kind==='match');expect(match.length).toBe(8);
  expect(match.reduce((n,q)=>n+q.items.length,0)).toBe(27);
  for(const q of match)expect(new Set(q.items.map(i=>i.answer)).size).toBe(q.items.length);
 });
});
