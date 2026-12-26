import { readingAudioPath } from './reading-audio';
import { PRACTICE_EXAMS } from './vietnamese-exams';
describe('Mỹ Duyên prerecorded reading',()=>{
 it('maps every current reading exam and excludes mathematics',()=>{
  const reading=PRACTICE_EXAMS.filter(exam=>exam.passage.trim()&&exam.subject!=='Toán 5');
  expect(reading).toHaveLength(20);
  for(const exam of reading)expect(readingAudioPath(exam.id)).toBe('/assets/reading-my-duyen/'+exam.id+'.mp3');
  expect(readingAudioPath('toan-5-on-tap-hki-100-cau')).toBeNull();
  expect(readingAudioPath('../other.mp3')).toBeNull();
  expect(readingAudioPath('tieng-viet-5-hki-2026-30-de-02')).toBeNull();
 });
});
