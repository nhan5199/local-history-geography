import { Component, computed, input } from '@angular/core';
export type ExamMathPart = {kind:'text';text:string} | {kind:'fraction';numerator:string;denominator:string};
/** Parse only explicit, authored fraction markers. Ordinary dates, URLs and slashes stay text. */
export function examMathParts(value:string,enabled=true):ExamMathPart[] {
  if(!enabled)return [{kind:'text',text:value}];
  const result:ExamMathPart[]=[];let last=0;
  const fraction=/(?:\\\(\s*)?\\frac\{([^{}\r\n]+)\}\{([^{}\r\n]+)\}(?:\s*\\\))?/g;
  for(const m of value.matchAll(fraction)){
    const i=m.index??0;
    // Do not consume spaces outside an explicit math delimiter.
    if(i>last)result.push({kind:'text',text:value.slice(last,i)});
    result.push({kind:'fraction',numerator:m[1],denominator:m[2]});
    last=i+m[0].length;
  }
  if(last<value.length)result.push({kind:'text',text:value.slice(last)});
  return result.length?result:[{kind:'text',text:value}];
}
@Component({
 selector:'app-exam-math-text',
 template:`@for(part of parts(); track $index){@if(part.kind==='text'){<span class="math-prose">{{part.text}}</span>}@else{<span class="exam-fraction" role="math" [attr.aria-label]="'Phân số '+part.numerator+' phần '+part.denominator"><span class="exam-numerator" aria-hidden="true">{{part.numerator}}</span><span class="exam-denominator" aria-hidden="true">{{part.denominator}}</span></span>}}`,
 styles:[`:host{display:inline;white-space:inherit}.math-prose{white-space:inherit}.exam-fraction{display:inline-grid;vertical-align:middle;grid-template-rows:auto auto;justify-items:stretch;align-items:center;text-align:center;line-height:1.14;min-width:1.05em;white-space:nowrap;overflow-wrap:normal;font-family:inherit;font-size:.96em;font-variant-numeric:lining-nums tabular-nums;margin-inline:.11em;color:inherit}.exam-numerator{padding:0 .2em .1em;border-bottom:1.5px solid currentColor}.exam-denominator{padding:.1em .2em 0}`]
})
export class ExamMathTextComponent {
 readonly value=input.required<string>();
 readonly enabled=input(true);
 readonly parts=computed(()=>examMathParts(this.value(),this.enabled()));
}
