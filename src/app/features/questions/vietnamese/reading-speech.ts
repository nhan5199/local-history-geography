/** Short, punctuation-aware pieces avoid long-utterance failures in browser speech engines. */
export function readingChunks(title:string,passage:string):string[] {
 const chunks:string[]=[];
 for(const line of [title,...passage.split(/\r?\n/)]){
  let rest=line.trim().replace(/\s+/g,' ');
  while(rest.length>220){
   const window=rest.slice(0,221);
   const end=Math.max(window.lastIndexOf('. '),window.lastIndexOf('! '),window.lastIndexOf('? '),window.lastIndexOf('… '),window.lastIndexOf('; '));
   const space=window.lastIndexOf(' ');
   const split=end>=60?end+1:space>0?space:220;
   chunks.push(rest.slice(0,split).trim());rest=rest.slice(split).trim();
  }
  if(rest)chunks.push(rest);
 }
 return chunks;
}

/** Prefer the user's device's Vietnamese voice; a later voice picker can pass its URI. */
export function vietnameseVoice(voices:readonly SpeechSynthesisVoice[],preferredURI?:string):SpeechSynthesisVoice|undefined {
 const matches=voices.filter(v=>/^vi(?:[-_]|$)/i.test(v.lang));
 return (preferredURI?matches.find(v=>v.voiceURI===preferredURI):undefined)
  ??matches.find(v=>v.default&&v.localService)
  ??matches.find(v=>v.localService)
  ??matches.find(v=>v.default)
  ??matches[0];
}
