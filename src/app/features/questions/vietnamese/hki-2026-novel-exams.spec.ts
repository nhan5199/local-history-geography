import {HKI_2026_NOVEL_EXAMS} from './hki-2026-novel-exams';
import {autoMaximum,objectiveMaximum,pointsFor} from './vietnamese-exams';
import {spanIds, textPieces, underlineScore, reportFrom, labelsFrom} from './exam-novel-types';
describe('held source interactions',()=>{
 const e=(n:number)=>HKI_2026_NOVEL_EXAMS.find(x=>x.id.endsWith('-'+String(n).padStart(2,'0')))!;
 const q=(n:number,k:number)=>e(n).questions.find(x=>x.number===k)!;
 const ids=(n:number,k:number,alt=0)=>q(n,k).underline!.spans.flatMap(g=>spanIds(q(n,k).context!,g.alternatives[Math.min(alt,g.alternatives.length-1)]));
 it('retains 18 held exams, 186 exact questions, 7 points each, and separate automatic maxima',()=>{
  expect(HKI_2026_NOVEL_EXAMS.length).toBe(18);expect(HKI_2026_NOVEL_EXAMS.reduce((a,b)=>a+b.questions.length,0)).toBe(186);
  const maxima=[4.5,5,5,5.5,4.5,4.5,4.25,5,4.5,4.5,5,4,4,4.5,4.5,5,5,4];
  expect(HKI_2026_NOVEL_EXAMS.map(objectiveMaximum)).toEqual(maxima);
  for(const exam of HKI_2026_NOVEL_EXAMS){expect(exam.questions.reduce((a,b)=>a+b.points,0)).toBe(7);expect(exam.writingPoints).toBe(10);expect(exam.questions.reduce((a,b)=>a+pointsFor(b,[]),0)).toBe(0);}
 });
 it('selects exact alternative phrases, repeated occurrences, optional words, and per-token source rubric',()=>{
  for(const exam of HKI_2026_NOVEL_EXAMS)for(const question of exam.questions.filter(x=>x.kind==='underline')){
   const spec=question.underline!,ctx=question.context!,correct=spec.spans.flatMap(g=>spanIds(ctx,g.alternatives[0]));
   expect(underlineScore(ctx,spec,JSON.stringify(correct))).toBe(spec.autoPoints);
   if(spec.scoreMode==='all'){
    expect(underlineScore(ctx,spec,JSON.stringify(correct.slice(1)))).toBe(0);
    const extra=textPieces(ctx).find(p=>p.id!==null&&!correct.includes(p.id!)&&!spec.optionalSpans.flatMap(x=>spanIds(ctx,x)).includes(p.id!));
    if(extra)expect(underlineScore(ctx,spec,JSON.stringify([...correct,extra.id]))).toBe(0);
   }
   expect(underlineScore(ctx,spec,'not json')).toBe(0);
  }
  expect(pointsFor(q(15,8),[JSON.stringify(ids(15,8,1))])).toBe(.5);
  expect(pointsFor(q(26,3),[JSON.stringify(ids(26,3,1))])).toBe(.5);
  expect(pointsFor(q(27,8),[JSON.stringify(ids(27,8).slice(0,1))])).toBe(.25);
  expect(pointsFor(q(6,10),[JSON.stringify(ids(6,10)),'Tác dụng do giáo viên chấm.'])).toBe(.5);
  expect(q(6,10).underline!.manualPoints).toBe(.5);
 });
 it('scores individual class words and only expressly allocated rewrite parts; report/annotate stay manual',()=>{
  expect(pointsFor(q(8,7),q(8,7).items.map(i=>i.answer))).toBe(1);
  expect(pointsFor(q(8,7),['Động từ','Động từ','Tính từ','Danh từ'])).toBe(.75);
  expect(pointsFor(q(5,10),[q(5,10).items[0].answer,'anything'])).toBe(.5);
  expect(pointsFor(q(14,8),[q(14,8).items[0].answer,'anything'])).toBe(.25);
  for(const n of [22,26,30]){const question=q(n,n===22?9:9);expect(autoMaximum(question)).toBe(0);expect(pointsFor(question,[question.items[0].answer,'anything'])).toBe(0);}
  expect(q(15,11).solutionTable?.[1]).toEqual(['','ĐT','','DT','TT','']);
  expect(pointsFor(q(15,11),['Em thích sách thú vị.','[]'])).toBe(0);
  expect(e(5).writingTableOption).toBe(1);expect(e(10).writingTableOption).toBe(0);
  expect(reportFrom('').rows.length).toBe(3);expect(labelsFrom('bad')).toEqual([]);
 });
});
