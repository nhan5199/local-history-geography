export type MathPreviewPart={kind:'text';text:string}|{kind:'fraction';whole:string;numerator:string;denominator:string};
export type MathEditorPart=MathPreviewPart & {raw:string};

/** Keep each exact canonical substring; only format an unambiguous integer fraction. */
export function mathEditorParts(value:string):MathEditorPart[]{
 const parts:MathEditorPart[]=[];let last=0;
 const pattern=/([+−-]?\d+)(?:[ \u00a0]+(\d+))?\/(\d+)/g;
 for(const match of value.matchAll(pattern)){
  const i=match.index??0;const end=i+match[0].length;
  const before=value[i-1]??'',after=value[end]??'';
  if(/[\d/]/.test(before)||/[\d/]/.test(after)||(/[.,]/.test(before)&&/\d/.test(value[i-2]??''))||(/[.,]/.test(after)&&/\d/.test(value[end+1]??'')))continue;
  if(i>last){const text=value.slice(last,i);parts.push({kind:'text',text,raw:text});}
  parts.push({kind:'fraction',whole:match[2]?match[1]:'',numerator:match[2]??match[1],denominator:match[3],raw:match[0]});
  last=end;
 }
 if(last<value.length){const text=value.slice(last);parts.push({kind:'text',text,raw:text});}
 return parts;
}
export function mathPreview(value:string):MathPreviewPart[]{
 return mathEditorParts(value).map(({raw,...part})=>part);
}

export function replaceMathSelection(value:string,start:number,end:number,insertion:string,maxLength:number):{value:string;caret:number}|null{
 const from=Math.max(0,Math.min(value.length,start)),to=Math.max(from,Math.min(value.length,end));
 const next=value.slice(0,from)+insertion+value.slice(to);
 if(next.length>maxLength)return null;
 return {value:next,caret:from+insertion.length};
}

export function fractionText(kind:'fraction'|'mixed',whole:string,numerator:string,denominator:string):string|null{
 const toInteger=(x:string)=>x.trim();
 const signed=/^[+−-]?\d+$/,unsigned=/^\d+$/;
 const w=toInteger(whole),n=toInteger(numerator),d=toInteger(denominator);
 if(!unsigned.test(d)||!(kind==='mixed'?unsigned:signed).test(n))return null;
 if(kind==='mixed'&&!signed.test(w))return null;
 // Preserve mathematically wrong but complete input for the pupil's self review.
 return kind==='mixed'?w+' '+n+'/'+d:n+'/'+d;
}
