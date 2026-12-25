import { describe,it,expect } from 'vitest';
import {examMathParts} from './exam-math-text';
describe('authored mathematical display',()=>{
 it('retains mixed number and Vietnamese text and stacks each explicit numerator/denominator',()=>{
  expect(examMathParts(String.raw`A. 2 \(\frac{1}{3}\) + \frac{3}{4} m²`)).toEqual([{kind:'text',text:'A. 2 '},{kind:'fraction',numerator:'1',denominator:'3'},{kind:'text',text:' + '},{kind:'fraction',numerator:'3',denominator:'4'},{kind:'text',text:' m²'}]);
 });
 it('retains date, number, malformed markers and literal markup as text',()=>{
  const t=String.raw`Ngày 25/12, 6,50; <img onerror="bad"> \frac{3}`;
  expect(examMathParts(t)).toEqual([{kind:'text',text:t}]);
 });
 it('preserves Vietnamese language literal content outside math subject',()=>{
  const t=String.raw`Đọc \frac{2}{3}`;expect(examMathParts(t,false)).toEqual([{kind:'text',text:t}]);
 });
});
