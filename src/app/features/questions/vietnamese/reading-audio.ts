/** Checked locally rendered Vietnamese narrator recordings; never use a default browser voice. */
const readingIds=new Set([
  'tieng-viet-5-binh-minh-tri-an',
  'tieng-viet-5-ngay-hanh-phuc',
  'tieng-viet-5-sac-mau-em-yeu',
  'tieng-viet-5-khuc-ca-rung-xanh',
  'tieng-viet-5-doi-giay-ba-ta-mau-xanh',
  'tieng-viet-5-bac-tho-gom',
  'tieng-viet-5-su-tich-cay-lua',
  'tieng-viet-5-gom-co-song-dong-nai',
]);
export function readingAudioPath(examId:string):string|null {
 return readingIds.has(examId)?'/assets/reading-ngoc-linh/'+examId+'.mp3':null;
}
