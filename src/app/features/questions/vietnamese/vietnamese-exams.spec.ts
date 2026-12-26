import { VIETNAMESE_EXAMS, PRACTICE_EXAMS, PRACTICE_CATALOG, getPracticeExam, objectiveMaximum, pointsFor, rowCorrect } from './vietnamese-exams';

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

describe('Provided grade 5 exams December 25',()=>{
  const forest=getPracticeExam('tieng-viet-5-khuc-ca-rung-xanh')!;
  const shoes=getPracticeExam('tieng-viet-5-doi-giay-ba-ta-mau-xanh')!;
  const maths=getPracticeExam('toan-5-de-thi-thu-cuoi-hoc-ki-1-02')!;
  it('retains all original sets and adds the 100-question math review alongside prior exams',()=>{
    expect(PRACTICE_EXAMS.length).toBe(21);expect(new Set(PRACTICE_EXAMS.map(x=>x.id)).size).toBe(21);
    expect(PRACTICE_CATALOG.filter(x=>x.questions[0].subject==='Tiếng Việt 5').length).toBe(19);
    expect(PRACTICE_CATALOG.filter(x=>x.questions[0].subject==='Toán 5').map(x=>x.id)).toEqual([maths.id,'toan-5-on-tap-hki-100-cau']);
  });
  it('preserves each printed total and the approved Q12 change, while free questions score zero automatically',()=>{
    expect([forest,shoes,maths].map(x=>x.questions.length)).toEqual([11,12,12]);
    expect([forest,shoes,maths].map(x=>x.questions.reduce((sum,q)=>sum+q.points,0))).toEqual([8,8,10]);
    expect([forest,shoes,maths].map(objectiveMaximum)).toEqual([2.5,4.5,4]);
    expect(shoes.questions[11].points).toBe(1.5);
    expect(forest.writingPoints).toBe(10);expect(forest.writing?.length).toBe(2);expect(forest.writingSolutions?.length).toBe(2);
    for (const exam of [forest,shoes,maths]) {
      expect(exam.questions.reduce((v,q)=>v+pointsFor(q,q.items.map(i=>i.answer)),0)).toBe(objectiveMaximum(exam));
      expect(exam.questions.reduce((v,q)=>v+pointsFor(q,[]),0)).toBe(0);
    }
  });
  it('preserves official matching and exact math choice key',()=>{
    expect(forest.questions[1].items.map(x=>x.answer[0])).toEqual(['b','c','d','a']);
    expect(maths.questions.slice(0,8).map(x=>x.items[0].answer[0])).toEqual(['B','C','B','D','C','B','B','C']);
    expect(shoes.questions.filter(q=>q.kind==='single').map(q=>q.items[0].answer[0])).toEqual(['B','C','D','C','C','C','A','C','D']);
    expect(maths.questions[11].solution).toContain('155 kg');
    expect(maths.questions[10].solution).toContain('1 225 m²');
  });
});

describe('Bác thợ gốm – source, scoring and catalogue',()=>{
 const exam=getPracticeExam('tieng-viet-5-bac-tho-gom')!;
 it('keeps exactly 12 questions, total 8 points and the printed levels',()=>{
  expect(exam.questions.map(q=>q.number)).toEqual(Array.from({length:12},(_,i)=>i+1));
  expect(exam.questions.reduce((sum,q)=>sum+q.points,0)).toBe(8);
  expect([1,2,3].map(level=>exam.questions.filter(q=>q.level===level).reduce((sum,q)=>sum+q.points,0))).toEqual([3,3,2]);
  expect(exam.questions.filter(q=>q.kind==='free').map(q=>q.number)).toEqual([6,7,12]);
  expect(exam.writing).toBeUndefined();
  expect(exam.poem).toBe(true);
  expect(exam.passage.split('\n\n').map(x=>x.split('\n').length)).toEqual([3,5,7,3]);
  expect(PRACTICE_CATALOG.find(x=>x.id===exam.id)?.questions[0].subject).toBe('Tiếng Việt 5');
 });
 it('retains exact source answer keys and independent scoring of the matching question',()=>{
  expect(exam.questions.filter(q=>q.kind==='single').map(q=>q.items[0].answer[0])).toEqual(['B','D','C','A','B','D','C','A']);
  const match=exam.questions[10];
  expect(match.kind).toBe('match');expect(match.items.map(x=>x.answer[0])).toEqual(['b','a']);
  expect(pointsFor(match,[match.items[0].answer,''])).toBe(.5);
  expect(pointsFor(match,[match.items[1].answer,match.items[0].answer])).toBe(0);
  expect(pointsFor(match,match.items.map(x=>x.answer))).toBe(1);
  expect(objectiveMaximum(exam)).toBe(5);
  expect(exam.questions.reduce((sum,q)=>sum+pointsFor(q,q.items.map(x=>x.answer)),0)).toBe(5);
  expect(exam.questions.reduce((sum,q)=>sum+pointsFor(q,[]),0)).toBe(0);
  expect(exam.questions[5].solution).not.toContain('đề cũ');
 });
});

describe('Đề 05 và 06 đối chiếu theo PDF và Word',()=>{
 const lua=getPracticeExam('tieng-viet-5-su-tich-cay-lua')!, gom=getPracticeExam('tieng-viet-5-gom-co-song-dong-nai')!;
 const q=(exam:typeof lua,n:number)=>exam.questions[n-1];
 it('preserves 24 questions, each total 8 and levels 3/3/2, original keys and self-review',()=>{
  for(const exam of [lua,gom]){
   expect(exam.questions.map(x=>x.number)).toEqual(Array.from({length:12},(_,i)=>i+1));
   expect(exam.questions.reduce((n,x)=>n+x.points,0)).toBe(8);
   expect([1,2,3].map(level=>exam.questions.filter(x=>x.level===level).reduce((total,x)=>total+x.points,0))).toEqual([3,3,2]);
   expect(exam.questions.reduce((n,x)=>n+pointsFor(x,x.items.map(i=>i.answer)),0)).toBe(objectiveMaximum(exam));
   expect(exam.questions.reduce((n,x)=>n+pointsFor(x,[]),0)).toBe(0);
   expect(exam.writing).toBeUndefined();
  }
  expect([objectiveMaximum(lua),objectiveMaximum(gom)]).toEqual([5.5,6]);
  expect(lua.questions.filter(x=>x.kind==='free').map(x=>x.number)).toEqual([7,10,12]);
  expect(gom.questions.filter(x=>x.kind==='free').map(x=>x.number)).toEqual([6,12]);
  expect(lua.questions.filter(x=>x.kind==='single').map(x=>x.items[0].answer[0])).toEqual(['A','D','C','A']);
  expect(gom.questions.filter(x=>x.kind==='single').map(x=>x.items[0].answer[0])).toEqual(['A','A','C','B','B']);
  expect(q(gom,5).points).toBe(1);
  expect(q(gom,2).items.map(i=>i.answer[0])).toEqual(['b','a']);
  expect(q(lua,5).items.map(i=>i.answer)).toEqual(['Sai','Đúng','Đúng','Sai']);
  expect(q(gom,4).items.map(i=>i.answer)).toEqual(['Sai','Đúng','Đúng','Sai']);
 });
 it('awards ordered events by the exact 0/.25/.5 rubric for all 24 permutations',()=>{
  const order=q(lua,3);
  expect(order.items.map(i=>i.answer)).toEqual(['3','1','4','2']);
  const permutations=(a:string[]):string[][]=>a.length===0?[[]]:a.flatMap((x,i)=>permutations(a.filter((_,j)=>i!==j)).map(p=>[x,...p]));
  for(const values of permutations(['1','2','3','4'])){
   const matches=values.filter((v,i)=>v===order.items[i].answer).length;
   expect(pointsFor(order,values)).toBe(matches===4?.5:matches>=2?.25:0);
  }
  expect(pointsFor(order,['3','','',''])).toBe(0);
  expect(pointsFor(order,['3','1','',''])).toBe(.25);
 });
 it('honors all 16 multiple-choice combinations with wrong-choice deductions and floor zero',()=>{
  const multi=q(lua,6), opts=multi.items[0].options!;
  expect(multi.items.map(i=>i.answer[0])).toEqual(['A','D']);
  for(let mask=0;mask<16;mask++){
   const selected=opts.filter((_,i)=>mask&(1<<i));
   const right=selected.filter(v=>['A','D'].includes(v[0])).length;
   expect(pointsFor(multi,selected)).toBe(Math.max(0,(right-(selected.length-right))*.5));
  }
  expect(pointsFor(multi,[opts[0],opts[0]])).toBe(.5);
 });
 it('accepts either order and cultivar aliases but never counts one concept twice',()=>{
  const item=q(lua,1);
  expect(pointsFor(item,['củ sắn','khoai'])).toBe(.5);
  expect([0,1].map(i=>rowCorrect(item,['củ sắn','khoai'],i))).toEqual([true,true]);
  expect(pointsFor(item,['củ mì','củ sắn'])).toBe(.25);
  expect([0,1].map(i=>rowCorrect(item,['củ mì','củ sắn'],i))).toEqual([true,false]);
  expect(pointsFor(q(lua,9),['Tôi','nai con'])).toBe(.5);
 });
 it('accepts digit grouping without misgrading incorrect decimals and checks the complete pronoun',()=>{
  expect(pointsFor(q(gom,3),['1141','1.090'])).toBe(.5);
  expect(pointsFor(q(gom,3),['1 141','1090'])).toBe(.5);
  expect(pointsFor(q(gom,3),['1.14','1090'])).toBe(.25);
  expect(pointsFor(q(gom,3),['1141','109'])).toBe(.25);
  expect(pointsFor(q(gom,8),['Chúng em'])).toBe(.5);
  expect(pointsFor(q(gom,8),['em'])).toBe(0);
 });
});
