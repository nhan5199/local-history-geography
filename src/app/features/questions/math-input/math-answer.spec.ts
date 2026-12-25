import { TestBed } from '@angular/core/testing';
import { MathAnswerComponent, readMathEditor } from './math-answer';
import { fractionText, mathPreview, mathEditorParts, replaceMathSelection } from './math-answer-format';

describe('Math input format',()=>{
 it('renders ordinary and mixed fractions without deleting spaces, decimal punctuation or line breaks',()=>{
  expect(mathPreview('Tính: 2 1/3 + 3/4.\n  14,5 × 2 = 29')).toEqual([
   {kind:'text',text:'Tính: '},{kind:'fraction',whole:'2',numerator:'1',denominator:'3'},
   {kind:'text',text:' + '},{kind:'fraction',whole:'',numerator:'3',denominator:'4'},{kind:'text',text:'.\n  14,5 × 2 = 29'}
  ]);
  expect(mathPreview('  1.234\n  5,67\n  1,5/2\n  1/2,5\n  1/2/3')).toEqual([{kind:'text',text:'  1.234\n  5,67\n  1,5/2\n  1/2,5\n  1/2/3'}]);
  const sample=' 2  1/3; 4/5\n6,3 × 2';expect(mathEditorParts(sample).map(p=>p.raw).join('')).toBe(sample);
 });
 it('retains wrong mathematical values for self review and requires only complete integer fields',()=>{
  expect(fractionText('mixed','2','1','3')).toBe('2 1/3');
  expect(fractionText('fraction','','−3','4')).toBe('−3/4');
  expect(fractionText('fraction','','5','0')).toBe('5/0');
  expect(fractionText('fraction','','5','')).toBeNull();
 });
 it('inserts precisely at the selected range and preserves limits',()=>{
  expect(replaceMathSelection('1 + 2',4,5,'3/4',100)).toEqual({value:'1 + 3/4',caret:7});
  expect(replaceMathSelection('12',1,1,',',10)).toEqual({value:'1,2',caret:2});
  expect(replaceMathSelection('abcdef',0,0,'+',6)).toBeNull();
 });
});
describe('Math answer field',()=>{
 it('renders an inline equation in the actual contenteditable field, edits, deletes, undoes and locks',async()=>{
  const fixture=TestBed.createComponent(MathAnswerComponent);
  fixture.componentRef.setInput('fieldId','short-math');
  fixture.componentRef.setInput('value','12');
  fixture.componentRef.setInput('maxLength',120);
  const emitted:string[]=[];fixture.componentInstance.valueChange.subscribe(v=>{emitted.push(v);fixture.componentRef.setInput('value',v);});
  const page=fixture.nativeElement as HTMLElement;
  const update=async()=>{fixture.detectChanges();await fixture.whenStable();fixture.detectChanges();};
  const select=(e:HTMLElement,start:number,end=start)=>{e.focus();const doc=e.ownerDocument,r=doc.createRange();r.setStart(e.firstChild!,start);r.setEnd(e.firstChild!,end);const sel=doc.getSelection()!;sel.removeAllRanges();sel.addRange(r);fixture.componentInstance.rememberSelection();};
  const fill=async(i:number,v:string)=>{const n=page.querySelectorAll<HTMLInputElement>('.math-builder input')[i];n.value=v;n.dispatchEvent(new Event('input'));await update();};
  await update();
  const field=page.querySelector<HTMLElement>('#short-math')!;
  expect(field.getAttribute('contenteditable')).toBe('true');select(field,1);
  page.querySelector<HTMLButtonElement>('[aria-label="Dấu phẩy thập phân"]')!.click();await update();
  expect(readMathEditor(field)).toBe('1,2');
  select(field,0,3);
  page.querySelectorAll<HTMLButtonElement>('.math-special')[0].click();await update();
  await fill(0,'3');await fill(1,'4');
  page.querySelector<HTMLButtonElement>('.math-insert')!.click();await update();
  expect(emitted).toEqual(['1,2','3/4']);expect(readMathEditor(field)).toBe('3/4');
  expect(field.querySelector('.math-expression[contenteditable="false"]')?.textContent).toBe('34');
  expect(field.querySelector('.math-numerator')?.textContent).toBe('3');
  expect(field.querySelector('.math-denominator')?.textContent).toBe('4');
  expect(page.querySelector('.math-preview')).toBeNull();
  field.querySelector<HTMLElement>('.math-expression')!.click();await update();
  expect(page.querySelector<HTMLInputElement>('.math-builder input')?.value).toBe('3');
  await fill(0,'5');page.querySelector<HTMLButtonElement>('.math-insert')!.click();await update();
  expect(readMathEditor(field)).toBe('5/4');
  field.querySelector<HTMLElement>('.math-expression')!.click();await update();
  Array.from(page.querySelectorAll<HTMLButtonElement>('.math-builder-actions button')).find(b=>b.textContent==='Xóa công thức')!.click();await update();
  expect(readMathEditor(field)).toBe('');
  field.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true,cancelable:true}));await update();
  expect(readMathEditor(field)).toBe('5/4');
  fixture.componentRef.setInput('locked',true);await update();
  expect(field.getAttribute('contenteditable')).toBe('false');expect(page.querySelector('.math-toolbar')).toBeNull();
  expect(field.querySelector('.math-expression')?.textContent).toBe('54');
 });
 it('preserves multiline text, exact mixed spacing and safely parses plain text markup',async()=>{
  const fixture=TestBed.createComponent(MathAnswerComponent);
  fixture.componentRef.setInput('fieldId','multi');fixture.componentRef.setInput('value','  Kết quả: 2  1/3\n<em>không phải HTML</em>');fixture.componentRef.setInput('multiline',true);
  fixture.detectChanges();await fixture.whenStable();fixture.detectChanges();
  const e=(fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('#multi')!;
  expect(readMathEditor(e)).toBe('  Kết quả: 2  1/3\n<em>không phải HTML</em>');
  expect(e.querySelector('em')).toBeNull();expect(e.querySelector('.math-whole')?.textContent).toBe('2');
  expect(e.querySelectorAll('.math-expression')).toHaveLength(1);
 });
});
