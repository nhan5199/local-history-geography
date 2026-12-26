export type Span=[number,number];
export interface UnderlineSpec{
 spans:{alternatives:Span[]}[];
 optionalSpans:Span[];
 scoreMode:'all'|'each';
 autoPoints:number;
 manualPoints:number;
 explanationPrompt?:string;
}
export interface TextPiece{ text:string;id:number|null;start:number;end:number; }
export function textPieces(text:string):TextPiece[]{
 const out:TextPiece[]=[];let pos=0;
 for(const hit of text.matchAll(/[\p{L}\p{M}\p{N}]+(?:[-–’'][\p{L}\p{M}\p{N}]+)*/gu)){
  const start=hit.index!,end=start+hit[0].length;
  if(start>pos)out.push({text:text.slice(pos,start),id:null,start:pos,end:start});
  out.push({text:hit[0],id:start,start,end});pos=end;
 }
 if(pos<text.length)out.push({text:text.slice(pos),id:null,start:pos,end:text.length});
 return out;
}
export function spanIds(text:string,span:Span):number[]{
 return textPieces(text).filter(p=>p.id!==null&&p.start>=span[0]&&p.end<=span[1]).map(p=>p.id!);
}
export function selectedIds(raw:string):number[]{
 try{const value=JSON.parse(raw);return Array.isArray(value)?[...new Set(value.filter(x=>Number.isInteger(x)&&x>=0))].sort((a,b)=>a-b):[];}catch{return [];}
}
export function underlineGrade(text:string,spec:UnderlineSpec,raw:string){
 const chosen=new Set(selectedIds(raw));const allowed=new Set<number>();const optional=new Set(spec.optionalSpans.flatMap(s=>spanIds(text,s)));
 const matched=spec.spans.map(g=>{
  const ids=g.alternatives.map(s=>spanIds(text,s));ids.flat().forEach(id=>allowed.add(id));
  // A group is satisfied only by a single complete source alternative, excluding unrelated selections.
  const local=new Set([...chosen].filter(id=>ids.some(a=>a.includes(id))));
  return ids.some(a=>a.length===local.size&&a.every(id=>local.has(id)));
 });
 const extras=[...chosen].filter(id=>!allowed.has(id)&&!optional.has(id));
 return {matched,allowed,optional,extras};
}
export function underlineScore(text:string,spec:UnderlineSpec,raw:string):number{
 const g=underlineGrade(text,spec,raw);
 return spec.scoreMode==='each'?spec.autoPoints*g.matched.filter(Boolean).length/spec.spans.length:g.matched.every(Boolean)&&g.extras.length===0?spec.autoPoints:0;
}
export interface WordLabel{ids:number[];label:'DT'|'ĐT'|'TT'}
export function labelsFrom(raw:string):WordLabel[]{
 try{const v=JSON.parse(raw);if(!Array.isArray(v))return [];return v.filter(x=>x&&Array.isArray(x.ids)&&x.ids.every(Number.isInteger)&&['DT','ĐT','TT'].includes(x.label));}catch{return [];}
}
export interface ReportState{header:string;place:string;title:string;recipient:string;time:string;rows:string[][];conclusion:string;reporter:string}
export const emptyReport=():ReportState=>({header:'',place:'',title:'',recipient:'',time:'',rows:Array.from({length:3},()=>['','','']),conclusion:'',reporter:''});
export function reportFrom(raw:string):ReportState{
 try{const v=JSON.parse(raw);const x=emptyReport();for(const k of ['header','place','title','recipient','time','conclusion','reporter'] as const)if(typeof v[k]==='string')x[k]=v[k];
 if(Array.isArray(v.rows)&&v.rows.length>=3&&v.rows.length<=10&&v.rows.every((r:unknown)=>Array.isArray(r)&&r.length===3&&r.every(y=>typeof y==='string')))x.rows=v.rows;return x;
 }catch{return emptyReport();}
}
