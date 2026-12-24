import { Component, ElementRef, computed, inject, input, signal } from '@angular/core';
import { type VietnameseExam, type ExamQuestion, itemCorrect, objectiveMaximum, pointsFor } from './vietnamese-exams';

export const createVietnameseAttempt=()=>({
 answers:signal<Record<number,string[]>>({}),
 writingChoice:signal<number|null>(null),
 writingAnswers:signal<Record<number,string>>({}),
 submitted:signal(false),
});
export type VietnameseAttempt=ReturnType<typeof createVietnameseAttempt>;

@Component({
 selector:'app-vietnamese-exam',
 templateUrl:'./vietnamese-exam.html',
 styleUrl:'./vietnamese-exam.scss',
})
export class VietnameseExamComponent {
 readonly exam=input.required<VietnameseExam>();
 private readonly host: ElementRef<HTMLElement>=inject(ElementRef);
 // In-memory page attempt only: no DB, session storage, or personal data.
 readonly attempt=input.required<VietnameseAttempt>();
 get answers(){return this.attempt().answers;}
 get writingChoice(){return this.attempt().writingChoice;}
 get writingAnswers(){return this.attempt().writingAnswers;}
 get submitted(){return this.attempt().submitted;}
 readonly max=computed(()=>objectiveMaximum(this.exam()));
 readonly score=computed(()=>this.exam().questions.reduce((n,q)=>n+pointsFor(q,this.answers()[q.number]??[]),0));
 readonly unanswered=computed(()=>this.exam().questions.filter(q=>q.kind!=='free').flatMap(q=>q.items.map((_,i)=>this.answer(q.number,i))).filter(v=>!v.trim()).length);
 readonly pointsFor=pointsFor;
 readonly itemCorrect=itemCorrect;
 readonly displayNumber=(n:number)=>n.toLocaleString('vi-VN',{maximumFractionDigits:2});
 readonly segments=(s:string)=>s.split('**').map((part,i)=>({part,bold:i%2===1}));
 readonly isPoem=computed(()=>this.exam().id==='tieng-viet-5-sac-mau-em-yeu');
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
   this.submitted.set(true);
   setTimeout(()=>this.host.nativeElement.querySelector<HTMLElement>('#viet-result')?.focus(),0);
 }
 retry():void {
   this.answers.set({}); this.writingAnswers.set({}); this.writingChoice.set(null);this.submitted.set(false);
   setTimeout(()=>this.host.nativeElement.querySelector<HTMLElement>('#viet-passage-title')?.focus(),0);
 }
}
