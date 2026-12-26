import { choiceText } from '../../../shared/data-access/choice-label';
import { NgTemplateOutlet } from '@angular/common';
import { ExamMathTextComponent } from '../math-input/exam-math-text';
import { MathAnswerComponent } from '../math-input/math-answer';
import { readingChunks, vietnameseVoice } from './reading-speech';
import { Component, ElementRef, computed, inject, input, signal, type AfterViewInit, type OnDestroy } from '@angular/core';
import { type VietnameseExam, type ExamQuestion, VIETNAMESE_SUBJECT, itemCorrect, objectiveMaximum, pointsFor, rowCorrect } from './vietnamese-exams';

export const createVietnameseAttempt=()=>({
 answers:signal<Record<number,string[]>>({}),
 writingChoice:signal<number|null>(null),
 writingAnswers:signal<Record<number,string>>({}),
 orders:signal<Record<number,number[]>>({}),
 submitted:signal(false),
 page:signal(0),
});
export type VietnameseAttempt=ReturnType<typeof createVietnameseAttempt>;

type OrderDrag={question:number;item:number;pointer:number;source:'pointer'|'touch';moved:boolean;original:number[];answers:string[]};
type OrderTouchPress={question:ExamQuestion;item:number;id:number;x:number;y:number;list:HTMLElement;timer:number;active:boolean};

@Component({
 selector:'app-vietnamese-exam',
 imports:[NgTemplateOutlet,MathAnswerComponent,ExamMathTextComponent],
 templateUrl:'./vietnamese-exam.html',
 styleUrls:['./vietnamese-exam.scss','./vietnamese-interactions.scss','./vietnamese-reader-layout.scss'],
})
export class VietnameseExamComponent implements AfterViewInit, OnDestroy {
 readonly exam=input.required<VietnameseExam>();
 private readonly host: ElementRef<HTMLElement>=inject(ElementRef);
 // In-memory page attempt only: no DB, session storage, or personal data.
 readonly attempt=input.required<VietnameseAttempt>();
 get answers(){return this.attempt().answers;}
 get writingChoice(){return this.attempt().writingChoice;}
 get writingAnswers(){return this.attempt().writingAnswers;}
 get submitted(){return this.attempt().submitted;}
 readonly subject=computed(()=>this.exam().subject??VIETNAMESE_SUBJECT);
 readonly hasReading=computed(()=>!!this.exam().passage);
 readonly isSymbolOption=(option:string)=>/^[+−<>=-]$/.test(option);
 readonly isMath=computed(()=>/^Toán(?:\s|$)/i.test(this.subject()));
 readonly pageCount=computed(()=>Math.max(1,Math.ceil(this.exam().questions.length/(this.exam().pageSize||this.exam().questions.length||1))));
 readonly page=computed(()=>Math.min(this.attempt().page(),this.pageCount()-1));
 readonly visibleQuestions=computed(()=>{const all=this.exam().questions,size=this.exam().pageSize||all.length||1;return all.slice(this.page()*size,(this.page()+1)*size);});
 readonly pageNumbers=computed(()=>Array.from({length:this.pageCount()},(_,i)=>i));
 readonly answeredQuestions=computed(()=>this.exam().questions.filter(q=>q.kind==='multiple'?(this.answers()[q.number]??[]).length>0:q.kind==='free'?!!this.answer(q.number).trim():q.items.every((_,i)=>!!this.answer(q.number,i).trim())).length);
 goPage(page:number):void {if(!this.exam().pageSize||page<0||page>=this.pageCount())return;this.closeDropdown();this.finishTouchPress(false);this.attempt().page.set(page);setTimeout(()=>{this.host.nativeElement.querySelector<HTMLElement>('#viet-questions-label')?.scrollIntoView?.({block:'start',behavior:'instant'});this.host.nativeElement.querySelector<HTMLElement>('#viet-questions-label')?.focus({preventScroll:true});this.queueMatchLines();},0);}
 readonly total=computed(()=>this.exam().questions.reduce((sum,q)=>sum+q.points,0));
 readonly max=computed(()=>objectiveMaximum(this.exam()));
 readonly score=computed(()=>this.exam().questions.reduce((n,q)=>n+pointsFor(q,this.answers()[q.number]??[]),0));
 readonly unanswered=computed(()=>this.exam().questions.filter(q=>q.kind!=='free').flatMap(q=>q.kind==='multiple'?[this.answers()[q.number]?.join('')??'']:q.items.map((_,i)=>this.answer(q.number,i))).filter(v=>!v.trim()).length);
 readonly pointsFor=pointsFor;
 readonly itemCorrect=itemCorrect;
 readonly choiceText=choiceText;
 choiceSolution(q:ExamQuestion):string {
  if(q.kind!=='single') return q.solution;
  const item=q.items[0], shown=choiceText(item.answer,item.options);
  return shown===item.answer?q.solution:q.solution.replace('Đáp án: '+item.answer,'Đáp án: '+shown);
 }
 readonly rowCorrect=rowCorrect;
 multipleSelected(q:ExamQuestion,option:string):boolean {return (this.answers()[q.number]??[]).includes(option);}
 multipleCorrect(q:ExamQuestion,option:string):boolean {return q.items.some(item=>itemCorrect(item,option));}
 toggleMultiple(q:ExamQuestion,option:string,selected:boolean):void {
  if(this.submitted()||q.kind!=='multiple'||!q.items[0].options?.includes(option))return;
  const current=this.answers()[q.number]??[];const next=selected?[...new Set([...current,option])]:current.filter(value=>value!==option);
  this.answers.update(all=>({...all,[q.number]:next}));
 }
 readonly openCombo=signal<string|null>(null);
 readonly selectedMatch=signal<Record<number,number|null>>({});
 readonly matchStatus=signal('');
 readonly matchLines=signal<Record<number,{x1:number;y1:number;x2:number;y2:number;color:string}[]>>({});
 private resizeObserver?:ResizeObserver;
 private lineFrame=0;
 readonly readerShortcut=signal(false);
 readonly readerOpen=signal(false);
 readonly readingActive=signal(false);
 readonly readingSpeechStatus=signal('');
 private readingGeneration=0;
 private readingUtterance?:SpeechSynthesisUtterance;
 private readingSynth?:SpeechSynthesis;
 toggleReadingAloud():void {
  if(this.readingActive()){this.stopReadingAloud();return;}
  if(!this.hasReading())return;
  const win=this.host.nativeElement.ownerDocument.defaultView as (Window & typeof globalThis)|null;
  const synth=win?.speechSynthesis, Utterance=win?.SpeechSynthesisUtterance;
  if(!synth||typeof Utterance!=='function'){
   this.readingSpeechStatus.set('Trình duyệt này chưa hỗ trợ đọc thành tiếng.');return;
  }
  const chunks=readingChunks(this.exam().title,this.exam().passage);
  if(!chunks.length)return;
  const voices=synth.getVoices();
  const voice=vietnameseVoice(voices);
  if(voices.length&&!voice){
   this.readingSpeechStatus.set('Thiết bị chưa có giọng tiếng Việt. Hãy bật hoặc tải giọng tiếng Việt trong cài đặt.');return;
  }
  const generation=++this.readingGeneration;
  this.readingSynth=synth;this.readingActive.set(true);this.readingSpeechStatus.set('Đang chuẩn bị giọng đọc…');
  const next=(index:number):void=>{
   if(generation!==this.readingGeneration)return;
   if(index>=chunks.length){this.readingUtterance=undefined;this.readingSynth=undefined;this.readingActive.set(false);this.readingSpeechStatus.set('Đã đọc hết bài.');return;}
   const utterance=new Utterance(chunks[index]);
   utterance.lang='vi-VN';utterance.rate=0.9;
   if(voice)utterance.voice=voice;
   this.readingUtterance=utterance;
   utterance.onstart=()=>{if(generation===this.readingGeneration)this.readingSpeechStatus.set('Đang đọc bài…');};
   utterance.onend=()=>{if(generation===this.readingGeneration)next(index+1);};
   utterance.onerror=()=>{if(generation===this.readingGeneration){
    this.stopReadingAloud(false);this.readingSpeechStatus.set('Không phát được giọng đọc. Hãy kiểm tra giọng tiếng Việt trên thiết bị và thử lại.');
   }};
   try{synth.speak(utterance);}catch{
    this.stopReadingAloud(false);this.readingSpeechStatus.set('Không phát được giọng đọc. Hãy thử lại.');
   }
  };
  next(0);
 }
 stopReadingAloud(announce=true):void {
  const wasActive=this.readingActive();++this.readingGeneration;
  const utterance=this.readingUtterance,synth=this.readingSynth;
  this.readingUtterance=undefined;this.readingSynth=undefined;this.readingActive.set(false);
  if(utterance){utterance.onstart=null;utterance.onend=null;utterance.onerror=null;}
  if(wasActive&&synth){try{synth.cancel();}catch{/* Device may already have stopped. */}}
  if(announce&&wasActive)this.readingSpeechStatus.set('Đã dừng đọc.');
 }

 private passageObserver?:IntersectionObserver;
 private readerQuery?:MediaQueryList;
 private readerWindow?:Window;
 private readerScroll?:{x:number;y:number;overflow:string};
 private readonly updateReaderShortcut=():void=>{
   const win=this.readerWindow;
   const pane=this.host.nativeElement.querySelector<HTMLElement>('.viet-questions-pane');
   const mobile=!!this.readerQuery?.matches;
   if(!mobile && this.readerOpen())this.closeReader();
   const rect=pane?.getBoundingClientRect();
   this.readerShortcut.set(this.hasReading()&&!!win&&mobile&&!!rect&&rect.top<=win.innerHeight*.7&&rect.bottom>40);
 };
 private get readerDialog():HTMLDialogElement|null {
   return this.host.nativeElement.querySelector<HTMLDialogElement>('#viet-reader-dialog');
 }
 openReader():void {
   const dialog=this.readerDialog,win=this.readerWindow;
   if(!dialog||!win||!this.readerQuery?.matches||dialog.open||typeof dialog.showModal!=='function')return;
   this.closeDropdown();
   const root=dialog.ownerDocument.documentElement;
   this.readerScroll={x:win.scrollX,y:win.scrollY,overflow:root.style.overflow};
   root.style.overflow='hidden';
   try{dialog.showModal();this.readerOpen.set(true);}
   catch{this.restoreReaderScroll();}
 }
 closeReader():void {if(this.readerDialog?.open){this.stopReadingAloud();this.readerDialog.close();}}
 readerBackdrop(event:MouseEvent):void {
   const dialog=this.readerDialog;
   if(dialog && event.target===dialog){
     const rect=dialog.getBoundingClientRect();
     if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)this.closeReader();
   }
 }
 private restoreReaderScroll():void {
   const saved=this.readerScroll,win=this.readerWindow;
   if(!saved||!win)return;
   win.document.documentElement.style.overflow=saved.overflow;
   if(win.scrollX!==saved.x||win.scrollY!==saved.y)win.scrollTo({left:saved.x,top:saved.y,behavior:'instant'});
   this.readerScroll=undefined;
 }
 readerClosed():void {
   this.stopReadingAloud();
   this.readerOpen.set(false);
   this.restoreReaderScroll();
   this.updateReaderShortcut();
   if(this.readerShortcut())this.host.nativeElement.querySelector<HTMLElement>('.viet-reader-trigger')?.focus({preventScroll:true});
   else this.host.nativeElement.querySelector<HTMLElement>('#viet-passage-title')?.focus({preventScroll:true});
 }
 ngAfterViewInit():void {
   if(typeof ResizeObserver!=='undefined'){
     this.resizeObserver=new ResizeObserver(()=>this.queueMatchLines());
     this.host.nativeElement.querySelectorAll('.viet-match-board').forEach(node=>this.resizeObserver!.observe(node));
   }
   this.queueMatchLines();
   this.host.nativeElement.addEventListener('touchstart',this.onOrderTouchStart,{passive:true});
   const win=this.host.nativeElement.ownerDocument.defaultView;
   if(win){
     this.readerWindow=win;
     this.readerQuery=typeof win.matchMedia==='function'?win.matchMedia('(max-width: 999px)'):undefined;
     this.readerQuery?.addEventListener('change',this.updateReaderShortcut);
     const pane=this.host.nativeElement.querySelector<HTMLElement>('.viet-questions-pane');
     if(pane&&typeof IntersectionObserver!=='undefined'){
       this.passageObserver=new IntersectionObserver(this.updateReaderShortcut,{rootMargin:'-40px 0px -30% 0px'});
       this.passageObserver.observe(pane);
     }else win.addEventListener('scroll',this.updateReaderShortcut,{passive:true});
     win.addEventListener('resize',this.updateReaderShortcut,{passive:true});
     this.updateReaderShortcut();
   }
 }
 ngOnDestroy():void {
   this.stopReadingAloud(false);
   this.host.nativeElement.removeEventListener('touchstart',this.onOrderTouchStart);
   this.finishTouchPress(false);
   this.resizeObserver?.disconnect();if(this.lineFrame)cancelAnimationFrame(this.lineFrame);
   this.passageObserver?.disconnect();
   this.readerQuery?.removeEventListener('change',this.updateReaderShortcut);
   this.readerWindow?.removeEventListener('scroll',this.updateReaderShortcut);
   this.readerWindow?.removeEventListener('resize',this.updateReaderShortcut);
   this.restoreReaderScroll();
 }
 matchOptions(q:ExamQuestion):string[] {return q.items[0]?.options??[];}
 matchColor(i:number):string {return ['#287d78','#3675a8','#6155a4','#947a18'][i%4];}
 selectedLeft(q:ExamQuestion):number|null {return this.selectedMatch()[q.number]??null;}
 selectMatchLeft(q:ExamQuestion,i:number):void {
   if(this.submitted())return;
   this.selectedMatch.update(prev=>({...prev,[q.number]:i}));
   this.matchStatus.set('Đã chọn '+q.items[i].prompt+'. Chọn một ý ở cột B.');
 }
 selectMatchRight(q:ExamQuestion,value:string):void {
   if(this.submitted())return;
   const i=this.selectedLeft(q);if(i===null)return;
   const existing=this.answer(q.number,i);
   this.setAnswer(q.number,i,existing===value?'':value);
   this.matchStatus.set(existing===value?'Đã bỏ nối '+q.items[i].prompt:'Đã nối '+q.items[i].prompt+' với '+value);
   this.queueMatchLines();
 }
 private queueMatchLines():void {
   if(typeof requestAnimationFrame==='undefined'||this.lineFrame)return;
   this.lineFrame=requestAnimationFrame(()=>{this.lineFrame=0;this.measureMatchLines();});
 }
 private measureMatchLines():void {
   const next:Record<number,{x1:number;y1:number;x2:number;y2:number;color:string}[]>={};
   for(const q of this.exam().questions.filter(item=>item.kind==='match')){
     const board=this.host.nativeElement.querySelector<HTMLElement>(`[data-match-question="${q.number}"]`);if(!board)continue;
     const rect=board.getBoundingClientRect();
     next[q.number]=q.items.flatMap((_,i)=>{
       const value=this.answer(q.number,i),j=this.matchOptions(q).indexOf(value);if(j<0)return [];
       const left=board.querySelector<HTMLElement>(`[data-match-left="${i}"] .match-dot`),right=board.querySelector<HTMLElement>(`[data-match-right="${j}"] .match-dot`);if(!left||!right)return [];
       const l=left.getBoundingClientRect(),r=right.getBoundingClientRect();
       return [{x1:l.left+l.width/2-rect.left,y1:l.top+l.height/2-rect.top,x2:r.left+r.width/2-rect.left,y2:r.top+r.height/2-rect.top,color:this.matchColor(i)}];
     });
   }
   this.matchLines.set(next);
 }

 private readonly drag=signal<OrderDrag|null>(null);
 private touchPress:OrderTouchPress|null=null;
 private touchDocument?:Document;
 private lastTouchEnd=0;
 readonly orderStatus=signal('');
 orderIndexes(q:ExamQuestion):number[] {return this.attempt().orders()[q.number]??q.items.map((_,i)=>i);}
 orderAnswered(q:ExamQuestion):boolean {return q.items.every((_,i)=>!!this.answer(q.number,i));}
 moveOrder(q:ExamQuestion,from:number,to:number,save=true):void {
   if(this.submitted()||from===to||to<0||to>=q.items.length)return;
   const next=[...this.orderIndexes(q)];const [moved]=next.splice(from,1);next.splice(to,0,moved);
   this.attempt().orders.update(prev=>({...prev,[q.number]:next}));
   this.answers.update(prev=>({...prev,[q.number]:[]}));
   if(save)this.saveOrder(q);else this.orderStatus.set(`Đã chuyển ý tới vị trí ${to+1}.`);
 }
 orderKey(event:KeyboardEvent,q:ExamQuestion,item:number):void {
   if(this.submitted()||!['ArrowUp','ArrowDown'].includes(event.key))return;
   event.preventDefault();const from=this.orderIndexes(q).indexOf(item);const to=from+(event.key==='ArrowUp'?-1:1);
   this.moveOrder(q,from,to);
   requestAnimationFrame(()=>this.host.nativeElement.querySelector<HTMLElement>(`[data-order-question="${q.number}"][data-order-item="${item}"]`)?.focus());
 }
 private saveOrder(q:ExamQuestion):void {
   if(this.submitted())return;
   const ranks=Array.from({length:q.items.length},()=> '');
   this.orderIndexes(q).forEach((item,i)=>ranks[item]=String(i+1));
   this.answers.update(prev=>({...prev,[q.number]:ranks}));this.orderStatus.set('Đã lưu thứ tự.');
 }
 // Mouse/pen use the existing pointer gesture. Touch gets a native TouchEvent
 // path because WebKit can cancel pointer capture or turn a held row into a text callout.
 private startOrderDrag(q:ExamQuestion,item:number,pointer:number,source:OrderDrag['source']):void {
   this.drag.set({question:q.number,item,pointer,source,moved:false,original:[...this.orderIndexes(q)],answers:[...(this.answers()[q.number]??[])]});
 }
 dragStart(event:PointerEvent,q:ExamQuestion,item:number):void {
   if(this.submitted()||event.pointerType==='touch'||event.button!==0||this.touchPress||Date.now()-this.lastTouchEnd<420)return;
   const row=event.currentTarget as HTMLElement;const target=event.target as HTMLElement;
   if(target.closest('button'))return;
   const list=row.closest<HTMLElement>('.viet-order-list');
   if(!list)return;event.preventDefault();
   // A touch pointer never depends on capture. Retain normal mouse/pen capture
   // where available; do not throw if an embedded browser rejects it.
   try{list.setPointerCapture(event.pointerId);}catch{/* pointer events still work within the list */}
   this.startOrderDrag(q,item,event.pointerId,'pointer');
 }
 draggingItem(q:ExamQuestion,item:number):boolean {const d=this.drag();return d?.question===q.number&&d.item===item;}
 private reorderAt(q:ExamQuestion,x:number,y:number):void {
   const d=this.drag();if(!d||d.question!==q.number)return;
   const target=this.host.nativeElement.ownerDocument.elementFromPoint(x,y)?.closest<HTMLElement>('.viet-order-row');
   if(!target||target.dataset['orderQuestion']!==String(q.number)||!this.host.nativeElement.contains(target))return;
   const to=Number(target.dataset['orderPosition']);const from=this.orderIndexes(q).indexOf(d.item);
   if(Number.isInteger(to)&&from>=0&&from!==to){this.moveOrder(q,from,to,false);this.drag.set({...d,moved:true});}
 }
 private finishOrderDrag(q:ExamQuestion,commit:boolean):void {
   const d=this.drag();if(!d||d.question!==q.number)return;
   this.drag.set(null);
   if(!d.moved){if(d.source==='touch')this.orderStatus.set('');return;}
   if(commit)this.saveOrder(q);
   else{this.attempt().orders.update(prev=>({...prev,[q.number]:d.original}));this.answers.update(prev=>({...prev,[q.number]:d.answers}));this.orderStatus.set('Đã hủy kéo thả.');}
 }
 dragMove(event:PointerEvent,q:ExamQuestion):void {
   const d=this.drag();if(!d||d.source!=='pointer'||d.pointer!==event.pointerId||d.question!==q.number)return;
   this.reorderAt(q,event.clientX,event.clientY);
 }
 dragEnd(event:PointerEvent,q:ExamQuestion):void {
   const d=this.drag();if(!d||d.source!=='pointer'||d.pointer!==event.pointerId||d.question!==q.number)return;
   this.finishOrderDrag(q,event.type==='pointerup');
 }

 // A short tap or swipe is not a reorder. A hold activates only if the finger
 // remains within the slop radius; subsequent touchmove can cancel native pan.
 // The temporary, non-passive move listener is removed on every end/cancel.
 private readonly onOrderTouchStart=(event:TouchEvent):void=>{
   if(this.submitted()||event.touches.length!==1||this.touchPress||this.drag())return;
   const target=event.target instanceof Element?event.target:null;
   const row=target?.closest<HTMLElement>('.viet-order-row');
   const list=row?.closest<HTMLElement>('.viet-order-list:not(.is-submitted)');
   if(!row||!list||!this.host.nativeElement.contains(row))return;
   const q=this.exam().questions.find(v=>v.kind==='order'&&v.number===Number(row.dataset['orderQuestion']));
   const item=Number(row.dataset['orderItem']);
   if(!q||!Number.isInteger(item)||item<0||item>=q.items.length)return;
   const touch=event.touches[0],doc=row.ownerDocument,win=doc.defaultView;
   if(!touch||!win)return;
   const press:OrderTouchPress={question:q,item,id:touch.identifier,x:touch.clientX,y:touch.clientY,list,timer:0,active:false};
   this.touchPress=press;this.touchDocument=doc;
   doc.addEventListener('touchstart',this.onOrderMultiTouch,{capture:true,passive:true});
   doc.addEventListener('touchmove',this.onOrderTouchMove,{capture:true,passive:false});
   doc.addEventListener('touchend',this.onOrderTouchEnd,{capture:true,passive:false});
   doc.addEventListener('touchcancel',this.onOrderTouchCancel,{capture:true,passive:true});
   win.addEventListener('blur',this.onOrderTouchBlur);
   press.timer=win.setTimeout(()=>{
     if(this.touchPress!==press||this.submitted())return;
     press.active=true;this.startOrderDrag(q,item,press.id,'touch');
     this.orderStatus.set('Đang kéo ý đã chọn.');
   },220);
 };
 private readonly onOrderMultiTouch=(event:TouchEvent):void=>{
   if(event.touches.length>1)this.finishTouchPress(false);
 };
 private readonly onOrderTouchMove=(event:TouchEvent):void=>{
   const press=this.touchPress;if(!press)return;
   if(event.touches.length!==1){this.finishTouchPress(false);return;}
   const touch=Array.from(event.touches).find(t=>t.identifier===press.id);
   if(!touch){this.finishTouchPress(false);return;}
   const distance=Math.hypot(touch.clientX-press.x,touch.clientY-press.y);
   if(!press.active){if(distance>9)this.finishTouchPress(false);return;}
   // If the system already took over the gesture, restore the original order.
   if(!event.cancelable){this.finishTouchPress(false);return;}
   event.preventDefault();
   if(distance>9||this.drag()?.moved)this.reorderAt(press.question,touch.clientX,touch.clientY);
 };
 private readonly onOrderTouchEnd=(event:TouchEvent):void=>{
   const press=this.touchPress;if(!press)return;
   const touch=Array.from(event.changedTouches).find(t=>t.identifier===press.id);if(!touch)return;
   if(press.active&&event.cancelable)event.preventDefault();
   const drop=press.list.ownerDocument.elementFromPoint(touch.clientX,touch.clientY)?.closest('.viet-order-list');
   this.finishTouchPress(press.active&&event.touches.length===0&&drop===press.list);
 };
 private readonly onOrderTouchCancel=():void=>{this.finishTouchPress(false);};
 private readonly onOrderTouchBlur=():void=>{this.finishTouchPress(false);};
 private finishTouchPress(commit:boolean):void {
   const press=this.touchPress,doc=this.touchDocument;if(!press)return;
   this.touchPress=null;this.touchDocument=undefined;this.lastTouchEnd=Date.now();
   doc?.defaultView?.clearTimeout(press.timer);
   doc?.removeEventListener('touchstart',this.onOrderMultiTouch,true);
   doc?.removeEventListener('touchmove',this.onOrderTouchMove,true);
   doc?.removeEventListener('touchend',this.onOrderTouchEnd,true);
   doc?.removeEventListener('touchcancel',this.onOrderTouchCancel,true);
   doc?.defaultView?.removeEventListener('blur',this.onOrderTouchBlur);
   if(this.drag()?.source==='touch')this.finishOrderDrag(press.question,commit);
 }
 blockOrderCallout(event:MouseEvent):void {
   if(this.touchPress||Date.now()-this.lastTouchEnd<420)event.preventDefault();
 }

 readonly activeOption=signal(0);
 comboId(q:number,i:number):string {return `viet-row-${q}-${i}`;}
 comboOptions(options:string[]):string[] {return ['',...options];}
 comboOpen(q:number,i:number):boolean {return this.openCombo()===this.comboId(q,i);}
 openDropdown(q:number,i:number,options:string[]):void {
   if(this.submitted())return;
   this.activeOption.set(Math.max(0,this.comboOptions(options).indexOf(this.answer(q,i))));
   this.openCombo.set(this.comboId(q,i));
 }
 closeDropdown():void {this.openCombo.set(null);}
 toggleDropdown(q:number,i:number,options:string[]):void {
   if(this.comboOpen(q,i))this.closeDropdown();else this.openDropdown(q,i,options);
 }
 chooseDropdown(q:number,i:number,value:string):void {
   this.setAnswer(q,i,value); this.closeDropdown();
 }
 dropdownKey(event:KeyboardEvent,q:number,i:number,options:string[]):void {
   if(this.submitted())return;
   const open=this.comboOpen(q,i);
   const last=options.length;
   switch(event.key){
     case 'ArrowDown': case 'ArrowUp':
       event.preventDefault();
       if(!open){this.openDropdown(q,i,options); if(!this.answer(q,i))this.activeOption.set(event.key==='ArrowDown'?1:last);}
       else this.activeOption.update(index=>Math.min(last,Math.max(0,index+(event.key==='ArrowDown'?1:-1))));
       break;
     case 'Home': case 'End':
       event.preventDefault(); if(!open)this.openDropdown(q,i,options); this.activeOption.set(event.key==='Home'?0:last); break;
     case 'Enter': case ' ':
       event.preventDefault(); if(open)this.chooseDropdown(q,i,this.comboOptions(options)[this.activeOption()]??'');else this.openDropdown(q,i,options); break;
     case 'Escape':
       if(open){event.preventDefault();this.closeDropdown();} break;
     case 'Tab': this.closeDropdown(); break;
   }
 }
 readonly displayNumber=(n:number)=>n.toLocaleString('vi-VN',{maximumFractionDigits:3});
 readonly segments=(s:string)=>s.split('**').map((part,i)=>({part,bold:i%2===1}));
 readonly isPoem=computed(()=>!!this.exam().poem||this.exam().id==='tieng-viet-5-sac-mau-em-yeu');
 answer(q:number,i=0):string { return this.answers()[q]?.[i]??''; }
 setAnswer(q:number,i:number,value:string):void {
   if(this.submitted())return;
   const qData=this.exam().questions.find(item=>item.number===q);
   if(!qData)return;
   const n=qData.kind==='free'?1:qData.items.length;
   if(i<0||i>=n)return;
   const current=Array.from({length:n},(_,j)=>this.answer(q,j));
   current[i]=value.slice(0,10000);
   this.answers.update(prev=>({...prev,[q]:current}));
 }
 write(choice:number,value:string):void {
   if(!this.submitted()) this.writingAnswers.update(prev=>({...prev,[choice]:value.slice(0,10000)}));
 }
 selectWriting(i:number):void {if(!this.submitted())this.writingChoice.set(i);}
 submit():void {
   if(this.submitted())return;
   this.finishTouchPress(false);
   this.closeDropdown();
   this.submitted.set(true);if(this.exam().pageSize)this.attempt().page.set(0);this.queueMatchLines();
   setTimeout(()=>this.host.nativeElement.querySelector<HTMLElement>('#viet-result')?.focus(),0);
 }
 retry():void {
   this.stopReadingAloud(false);this.readingSpeechStatus.set('');
   this.finishTouchPress(false);
   this.closeDropdown();this.selectedMatch.set({});this.matchStatus.set('');this.matchLines.set({});
   this.answers.set({}); this.attempt().page.set(0); this.attempt().orders.set({}); this.orderStatus.set(''); this.drag.set(null); this.writingAnswers.set({}); this.writingChoice.set(null);this.submitted.set(false);
   setTimeout(()=>{
     const el=this.host.nativeElement;
     el.querySelector<HTMLElement>('.viet-questions-scroll')?.scrollTo({top:0,behavior:'instant'});
     el.querySelector<HTMLElement>('.viet-reading-scroll')?.scrollTo({top:0,behavior:'instant'});
     el.querySelector<HTMLElement>('.viet-reader-dialog-body')?.scrollTo({top:0,behavior:'instant'});
     el.querySelector<HTMLElement>('#viet-passage-title')?.focus();
   },0);
 }
}
