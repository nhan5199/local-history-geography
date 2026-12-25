import { Component, ElementRef, HostListener, computed, effect, input, output, signal, viewChild } from '@angular/core';
import { fractionText, mathEditorParts, replaceMathSelection } from './math-answer-format';

type Builder='fraction'|'mixed';
type Span={start:number;end:number};
type Snapshot={value:string;selection:Span};
const maxHistory=80;

/** Only serializes text and the canonical data value of our own noneditable math chips. */
export function readMathEditor(node:Node):string {
 if(node.nodeType===3)return (node.nodeValue??'').replace(/\u200b/g,'');
 if(node.nodeType===1){
  const element=node as HTMLElement;
  if(element.classList.contains('math-expression')&&element.hasAttribute('data-math-value'))return element.dataset['mathValue']??'';
  if(element.tagName==='BR')return '\n';
 }
 let out='';let previousBlock=false;
 for(const child of Array.from(node.childNodes)){
  const block=child.nodeType===1&&['DIV','P'].includes((child as Element).tagName);
  if((block||previousBlock)&&out&&!out.endsWith('\n'))out+='\n';
  out+=readMathEditor(child);previousBlock=block;
 }
 return out;
}

@Component({
 selector:'app-math-answer',
 templateUrl:'./math-answer.html',
 styleUrl:'./math-answer.scss',
})
export class MathAnswerComponent {
 fieldId=input.required<string>();
 value=input.required<string>();
 multiline=input(false);
 rows=input(5);
 maxLength=input(10000);
 locked=input(false);
 placeholder=input('Nhập phép tính và đáp số…');
 valueChange=output<string>();
 private readonly editor=viewChild<ElementRef<HTMLElement>>('editor');
 private readonly builderPanel=viewChild<ElementRef<HTMLElement>>('builderPanel');
 readonly keyboardFocus=signal(false);
 @HostListener('document:keydown',['$event']) trackKeyboard(e:KeyboardEvent):void{if(e.key==='Tab')this.keyboardFocus.set(true);}
 @HostListener('document:pointerdown') trackPointer():void{this.keyboardFocus.set(false);}
 readonly keys=[
  {label:'+',name:'Cộng'}, {label:'−',name:'Trừ'}, {label:'×',name:'Nhân'}, {label:'÷',name:'Chia'}, {label:':',name:'Chia dạng hai chấm'}, {label:'=',name:'Bằng'},
  {label:'(',name:'Mở ngoặc'}, {label:')',name:'Đóng ngoặc'}, {label:',',name:'Dấu phẩy thập phân'}, {label:'.',name:'Dấu chấm'}, {label:'%',name:'Phần trăm'}, {label:'²',name:'Bình phương'}, {label:'³',name:'Lập phương'}
 ];
 readonly composing=signal(false);
 readonly builder=signal<Builder|null>(null);
 readonly editing=signal(false);
 readonly whole=signal('');
 readonly numerator=signal('');
 readonly denominator=signal('');
 readonly note=signal('');
 readonly formula=computed(()=>{const mode=this.builder();return mode?fractionText(mode,this.whole(),this.numerator(),this.denominator()):null;});
 private selection:Span={start:0,end:0};
 private builderSelection:Span={start:0,end:0};
 private lastValue='';
 private lastSelection:Span={start:0,end:0};
 private undoStack:Snapshot[]=[];
 private redoStack:Snapshot[]=[];
 private syncInitialized=false;
 constructor(){
  effect(()=>{
   const element=this.editor()?.nativeElement,value=this.value(),locked=this.locked();
   if(!element)return;
   if(locked){this.builder.set(null);this.editing.set(false);this.note.set('');this.composing.set(false);}
   if(!this.syncInitialized||readMathEditor(element)!==value){
    this.syncInitialized=true;
    this.undoStack=[];this.redoStack=[];
    this.selection={start:value.length,end:value.length};this.lastSelection={...this.selection};
    this.lastValue=value;this.renderValue(value);
   }else if(locked)this.renderValue(value);
   this.setChipTabIndexes();
  });
  effect(()=>{const panel=this.builderPanel()?.nativeElement;if(panel&&this.builder())panel.querySelector<HTMLInputElement>('input')?.focus({preventScroll:true});});
 }

 // Create only text nodes and a fixed, accessible equation structure. Never insert HTML.
 private renderValue(value:string):void{
  const e=this.editor()?.nativeElement;if(!e)return;
  const doc=e.ownerDocument,fragment=doc.createDocumentFragment();
  for(const p of mathEditorParts(value)){
   if(p.kind==='text'){fragment.append(doc.createTextNode(p.raw));continue;}
   const chip=doc.createElement('span');chip.className='math-expression';
   chip.setAttribute('contenteditable','false');chip.dataset['mathValue']=p.raw;
   chip.setAttribute('role','math');
   chip.setAttribute('aria-label',(p.whole?'Hỗn số '+p.whole+' và ':'Phân số ')+p.numerator+' phần '+p.denominator+(this.locked()?'':'; nhấn Enter để sửa công thức'));
   if(!this.locked()){chip.tabIndex=0;chip.title='Chọn để sửa công thức';}
   if(p.whole){const whole=doc.createElement('span');whole.className='math-whole';whole.textContent=p.whole;whole.setAttribute('aria-hidden','true');chip.append(whole);}
   const frac=doc.createElement('span');frac.className='math-fraction';frac.setAttribute('aria-hidden','true');
   const n=doc.createElement('span');n.className='math-numerator';n.textContent=p.numerator;
   const d=doc.createElement('span');d.className='math-denominator';d.textContent=p.denominator;
   frac.append(n,d);chip.append(frac);fragment.append(chip);
  }
  // A trailing newline needs a zero-width caret stop to keep Chromium on the next line.
  if(value.endsWith('\n'))fragment.append(doc.createTextNode('\u200b'));
  e.replaceChildren(fragment);
 }
 private setChipTabIndexes():void{
  const e=this.editor()?.nativeElement;if(!e)return;
  e.querySelectorAll<HTMLElement>('.math-expression').forEach(chip=>{
   if(this.locked()){chip.removeAttribute('tabindex');chip.removeAttribute('title');}
   else chip.tabIndex=0;
  });
 }
 private normalized(value:string):string{return this.multiline()?value.replace(/\r\n?/g,'\n'):value.replace(/[\r\n]+/g,' ');}
 private readValue():string{
  const e=this.editor()?.nativeElement;if(!e)return this.value();
  // Native contenteditable produces a lone BR when the last item is deleted.
  if(e.childNodes.length===1&&e.firstChild?.nodeName==='BR')return '';
  return this.normalized(readMathEditor(e));
 }
 private offset(node:Node,offset:number):number{
  const e=this.editor()?.nativeElement;if(!e)return this.lastValue.length;
  const chip=(node.nodeType===1?node as Element:node.parentElement)?.closest('.math-expression');
  if(chip&&e.contains(chip)){
   const parent=chip.parentNode;if(parent){const index=Array.from(parent.childNodes).indexOf(chip);return this.offset(parent,index+(offset>0?1:0));}
  }
  const range=e.ownerDocument.createRange();range.selectNodeContents(e);range.setEnd(node,offset);
  return this.normalized(readMathEditor(range.cloneContents())).length;
 }
 rememberSelection():void{
  const e=this.editor()?.nativeElement,s=e?.ownerDocument.getSelection();
  if(!e||!s||s.rangeCount===0)return;
  const r=s.getRangeAt(0);
  if(!e.contains(r.startContainer)||!e.contains(r.endContainer))return;
  this.selection={start:this.offset(r.startContainer,r.startOffset),end:this.offset(r.endContainer,r.endOffset)};
 }
 private placeSelection(span:Span,focus=true):void{
  const e=this.editor()?.nativeElement;if(!e)return;
  if(focus)e.focus({preventScroll:true});
  const doc=e.ownerDocument,selection=doc.getSelection();if(!selection)return;
  function point(raw:number,end:boolean):{node:Node;offset:number}{
   let offset=Math.max(0,raw);
   for(let i=0;i<e!.childNodes.length;i++){
    const c=e!.childNodes[i],len=readMathEditor(c).length;
    if(c.nodeType===3&&offset<=len){
     let rawOffset=0,visible=0;const raw=c.nodeValue??'';
     while(rawOffset<raw.length&&visible<offset){if(raw[rawOffset]!=='\u200b')visible++;rawOffset++;}
     if(offset===len&&raw.endsWith('\n')&&e!.childNodes[i+1]?.nodeValue==='\u200b')return {node:e!.childNodes[i+1],offset:1};
     return {node:c,offset:rawOffset};
    }
    if(offset===0)return {node:e!,offset:i};
    if(offset<=len)return {node:e!,offset:i+(offset===len||end?1:0)};
    offset-=len;
   }
   return {node:e!,offset:e!.childNodes.length};
  }
  const start=point(span.start,false),end=point(span.end,true),range=doc.createRange();
  range.setStart(start.node,start.offset);range.setEnd(end.node,end.offset);
  selection.removeAllRanges();selection.addRange(range);this.selection={...span};
 }
 private pushHistory(value:string,selection:Span):void{
  this.undoStack.push({value,selection:{...selection}});
  if(this.undoStack.length>maxHistory)this.undoStack.shift();
  this.redoStack=[];
 }
 private emitChange(value:string,selection:Span):void{
  if(value!==this.lastValue){
   this.pushHistory(this.lastValue,this.lastSelection);
   this.lastValue=value;this.valueChange.emit(value);
  }
  this.lastSelection={...selection};
 }
 onInput():void{
  if(this.locked()||this.composing())return;
  this.rememberSelection();
  const value=this.readValue();
  if(value.length>this.maxLength()){
   this.renderValue(this.lastValue);this.placeSelection(this.lastSelection);this.note.set('Ô đã đạt giới hạn ký tự.');return;
  }
  this.note.set('');this.emitChange(value,this.selection);
  if(!value&&this.editor()?.nativeElement.childNodes.length){this.renderValue('');this.placeSelection({start:0,end:0});}
 }
 endComposition():void{this.composing.set(false);this.onInput();}
 onBlur(event:FocusEvent):void{
  const e=this.editor()?.nativeElement;
  if(this.composing()||this.locked()||(event.relatedTarget instanceof Node&&e?.contains(event.relatedTarget)))return;
  this.rememberSelection();this.onInput();
  // Format complete typed fractions only after editing; this avoids turning 3/5 into a chip
  // while a pupil is still typing 3/55. The builder and paste format immediately.
  const expected=mathEditorParts(this.lastValue).filter(p=>p.kind==='fraction').length;
  if(e?.querySelectorAll('.math-expression').length!==expected)this.renderValue(this.lastValue);
 }
 keepCaret(event:PointerEvent):void{
  this.rememberSelection();
  if(event.pointerType==='mouse')event.preventDefault();
 }
 insertKey(key:string):void{
  if(this.locked()||this.composing())return;
  const e=this.editor()?.nativeElement;if(e?.contains(e.ownerDocument.activeElement))this.rememberSelection();this.insertText(key,this.selection);
 }
 openBuilder(mode:Builder):void{
  if(this.locked()||this.composing())return;
  const e=this.editor()?.nativeElement;if(e?.contains(e.ownerDocument.activeElement))this.rememberSelection();this.builderSelection={...this.selection};
  const selected=this.readValue().slice(this.selection.start,this.selection.end).trim();
  const parsed=mathEditorParts(selected);
  const part=parsed.length===1&&parsed[0].kind==='fraction'?parsed[0]:null;
  this.builder.set(mode);this.editing.set(!!part);
  this.whole.set(mode==='mixed'?(part?.whole??(/^[+−-]?\d+$/.test(selected)?selected:'')):'');
  this.numerator.set(part?.numerator??(mode==='fraction'&&/^[+−-]?\d+$/.test(selected)?selected:''));
  this.denominator.set(part?.denominator??'');this.note.set('');
 }
 private editChip(chip:HTMLElement):void{
  if(this.locked()||this.composing())return;
  const parent=chip.parentNode;if(!parent)return;
  const start=this.offset(parent,Array.from(parent.childNodes).indexOf(chip));
  const raw=chip.dataset['mathValue']??'',part=mathEditorParts(raw)[0];
  if(part?.kind!=='fraction')return;
  this.builderSelection={start,end:start+raw.length};this.selection={...this.builderSelection};
  this.builder.set(part.whole?'mixed':'fraction');this.editing.set(true);
  this.whole.set(part.whole);this.numerator.set(part.numerator);this.denominator.set(part.denominator);this.note.set('');
 }
 onEditorClick(event:MouseEvent):void{
  const e=this.editor()?.nativeElement,t=event.target;
  if(e&&t instanceof Element){const chip=t.closest<HTMLElement>('.math-expression');if(chip&&e.contains(chip)){this.editChip(chip);return;}}
  this.rememberSelection();
 }
 closeBuilder():void{this.builder.set(null);this.editing.set(false);this.note.set('');}
 insertFraction():void{
  const value=this.formula();
  if(!value||this.locked()||this.composing())return;
  if(this.insertText(value,this.builderSelection))this.closeBuilder();
 }
 removeFraction():void{
  if(this.editing()&&this.insertText('',this.builderSelection))this.closeBuilder();
 }
 private insertText(text:string,selection:Span):boolean{
  if(this.locked()||this.composing())return false;
  const old=this.readValue(),change=replaceMathSelection(old,selection.start,selection.end,this.normalized(text),this.maxLength());
  if(!change){this.note.set('Ô đã đạt giới hạn ký tự.');return false;}
  this.lastSelection={...selection};this.renderValue(change.value);
  const next={start:change.caret,end:change.caret};this.placeSelection(next);
  this.note.set('');this.emitChange(change.value,next);return true;
 }
 onPaste(event:ClipboardEvent):void{
  event.preventDefault();if(this.locked()||this.composing())return;
  this.rememberSelection();this.insertText(event.clipboardData?.getData('text/plain')??'',this.selection);
 }
 onCopy(event:ClipboardEvent,cut=false):void{
  this.rememberSelection();
  if(this.selection.end===this.selection.start||!event.clipboardData)return;
  event.preventDefault();
  event.clipboardData.setData('text/plain',this.readValue().slice(this.selection.start,this.selection.end));
  if(cut&&!this.locked())this.insertText('',this.selection);
 }
 private deleteChip(backward:boolean):boolean{
  this.rememberSelection();const s=this.selection;
  if(s.start!==s.end){return this.insertText('',s);}
  let at=0;
  for(const p of mathEditorParts(this.readValue())){
   const end=at+p.raw.length;
   if(p.kind==='fraction'&&(backward?s.start===end:s.start===at))return this.insertText('',{start:at,end});
   at=end;
  }
  return false;
 }
 private history(redo:boolean):void{
  const source=redo?this.redoStack:this.undoStack,target=redo?this.undoStack:this.redoStack,next=source.pop();
  if(!next)return;target.push({value:this.lastValue,selection:{...this.selection}});
  this.lastValue=next.value;this.renderValue(next.value);this.placeSelection(next.selection);
  this.lastSelection={...next.selection};this.valueChange.emit(next.value);this.note.set('');
 }
 onKeydown(event:KeyboardEvent):void{
  if(this.locked()||this.composing()||event.isComposing)return;
  const target=event.target;
  if(target instanceof HTMLElement&&target.classList.contains('math-expression')&&(event.key==='Enter'||event.key===' ')){
   event.preventDefault();this.editChip(target);return;
  }
  this.rememberSelection();this.lastSelection={...this.selection};
  if((event.ctrlKey||event.metaKey)&&['z','y'].includes(event.key.toLowerCase())){
   event.preventDefault();this.history(event.key.toLowerCase()==='y'||event.shiftKey);return;
  }
  if(event.key==='Enter'){event.preventDefault();if(this.multiline())this.insertText('\n',this.selection);}
  else if(event.key==='Backspace'||event.key==='Delete'){
   if(this.deleteChip(event.key==='Backspace'))event.preventDefault();
  }
 }
 onBeforeInput(event:InputEvent):void{
  if(this.locked()||this.composing()||event.isComposing)return;
  this.rememberSelection();this.lastSelection={...this.selection};
  if(event.inputType==='insertParagraph'||event.inputType==='insertLineBreak'){
   event.preventDefault();if(this.multiline())this.insertText('\n',this.selection);
  }else if(event.inputType==='deleteContentBackward'||event.inputType==='deleteContentForward'){
   if(this.deleteChip(event.inputType==='deleteContentBackward'))event.preventDefault();
  }else if(event.inputType==='historyUndo'||event.inputType==='historyRedo'){
   event.preventDefault();this.history(event.inputType==='historyRedo');
  }
 }
}
