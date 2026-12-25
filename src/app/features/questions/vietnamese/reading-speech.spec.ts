import { readingChunks, vietnameseVoice } from './reading-speech';

describe('Vietnamese reading speech',()=>{
 it('reads title and every word in original order, keeping chunks bounded',()=>{
  const title='Gốm cổ sông Đồng Nai';
  const passage=('Sông Đồng Nai. Một câu dài hơn. '.repeat(18))+'\nKết bài.\n';
  const chunks=readingChunks(title,passage);
  expect(chunks[0]).toBe(title);
  expect(chunks.join(' ')).toBe((title+' '+passage).trim().replace(/\s+/g,' '));
  expect(chunks.every(x=>x.length<=220)).toBe(true);
  expect(readingChunks('','  ')).toEqual([]);
 });
 it('chooses local Vietnamese over non-Vietnamese default, supports a future explicit voice',()=>{
  const voice=(lang:string,voiceURI:string,localService:boolean,def=false):SpeechSynthesisVoice=>({lang,voiceURI,localService,default:def,name:voiceURI});
  const voices=[voice('en-US','en',true,true),voice('vi-VN','vi-online',false,true),voice('vi-VN','vi-local',true)];
  expect(vietnameseVoice(voices)?.voiceURI).toBe('vi-local');
  expect(vietnameseVoice(voices,'vi-online')?.voiceURI).toBe('vi-online');
  expect(vietnameseVoice([voices[0]])).toBeUndefined();
 });
});
