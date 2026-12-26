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
  'tieng-viet-5-hki-2026-30-de-01',
  'tieng-viet-5-hki-2026-30-de-04',
  'tieng-viet-5-hki-2026-30-de-07',
  'tieng-viet-5-hki-2026-30-de-09',
  'tieng-viet-5-hki-2026-30-de-11',
  'tieng-viet-5-hki-2026-30-de-12',
  'tieng-viet-5-hki-2026-30-de-13',
  'tieng-viet-5-hki-2026-30-de-16',
  'tieng-viet-5-hki-2026-30-de-24',
  'tieng-viet-5-hki-2026-30-de-25',
  'tieng-viet-5-hki-2026-30-de-29',
  'tieng-viet-5-hki-2026-30-de-19',
]);
export function readingAudioPath(examId:string):string|null {
 return readingIds.has(examId)?'/assets/reading-my-duyen/'+examId+'.mp3':null;
}
