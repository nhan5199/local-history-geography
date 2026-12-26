import { readingAudioPath } from './reading-audio';
import { PRACTICE_EXAMS } from './vietnamese-exams';
describe('Mỹ Duyên prerecorded reading',()=>{
 it('keeps all 20 verified recordings and only exposes the reader where the exact recording exists',()=>{
  const reading=PRACTICE_EXAMS.filter(exam=>exam.passage.trim()&&exam.subject!=='Toán 5');
  const awaiting=new Set([2,3,5,6,8,10,14,15,17,18,20,21,22,23,26,27,28,30].map(n=>'tieng-viet-5-hki-2026-30-de-'+String(n).padStart(2,'0')));
  expect(reading).toHaveLength(38);
  expect(reading.filter(exam=>awaiting.has(exam.id))).toHaveLength(18);
  expect(reading.filter(exam=>!awaiting.has(exam.id))).toHaveLength(20);
  for(const exam of reading)expect(readingAudioPath(exam.id)).toBe(awaiting.has(exam.id)?null:'/assets/reading-my-duyen/'+exam.id+'.mp3');
  expect(readingAudioPath('toan-5-on-tap-hki-100-cau')).toBeNull();
  expect(readingAudioPath('../other.mp3')).toBeNull();
 });
});
