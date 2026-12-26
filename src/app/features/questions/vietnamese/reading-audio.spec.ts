import { readingAudioPath } from './reading-audio';
import { PRACTICE_EXAMS } from './vietnamese-exams';
describe('Ngọc Linh prerecorded reading',()=>{
 it('maps every current reading exam and excludes mathematics',()=>{
  const reading=PRACTICE_EXAMS.filter(exam=>exam.passage.trim()&&exam.subject!=='Toán 5');
  expect(reading).toHaveLength(8);
  for(const exam of reading)expect(readingAudioPath(exam.id)).toBe('/assets/reading-ngoc-linh/'+exam.id+'.mp3');
  expect(readingAudioPath('toan-5-on-tap-hki-100-cau')).toBeNull();
  expect(readingAudioPath('../other.mp3')).toBeNull();
 });
});
