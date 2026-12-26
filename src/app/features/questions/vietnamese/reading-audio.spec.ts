import { readingAudioPath } from './reading-audio';
import { PRACTICE_EXAMS } from './vietnamese-exams';
describe('Mỹ Duyên prerecorded reading',()=>{
 it('provides only all 38 exact verified readings and excludes math and unknown IDs',()=>{
  const reading=PRACTICE_EXAMS.filter(exam=>exam.passage.trim()&&exam.subject!=='Toán 5');
  expect(reading).toHaveLength(38);
  expect(new Set(reading.map(exam=>exam.id)).size).toBe(38);
  for(const exam of reading)expect(readingAudioPath(exam.id)).toBe('/assets/reading-my-duyen/'+exam.id+'.mp3');
  expect(readingAudioPath('toan-5-on-tap-hki-100-cau')).toBeNull();
  expect(readingAudioPath('../other.mp3')).toBeNull();
 });
});
