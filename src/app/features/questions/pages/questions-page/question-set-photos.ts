import { PLACE_PHOTOS, type PlacePhotoEntry } from '../../../map/data/place-photos';

// Resolve only named places in the set title, not incidental mentions in questions
// or a region tag that could apply to unrelated subjects. Prefer the first, more
// specific landmark when a title names both a landmark and the surrounding place.
const namedPlaces: readonly (readonly [string, readonly string[]])[] = [
  ['dao-o', ['đảo ó']],
  ['bau-sau', ['bàu sấu']],
  ['tran-bien', ['văn miếu trấn biên']],
  ['dai-giac', ['chùa đại giác']],
  ['da-ba-chong', ['đá ba chồng']],
  ['chua-chan', ['núi chứa chan']],
  ['ba-ra', ['núi bà rá']],
  ['giang-dien', ['thác giang điền']],
  ['thac-dung', ['thác đứng']],
  ['thac-mai', ['thác mai']],
  ['hang-gon', ['mộ cự thạch hàng gòn', 'di tích hàng gòn']],
  ['bu-lach', ['trảng cỏ bù lạch']],
  ['soc-bom-bo', ['sóc bom bo']],
  ['bo-cap-vang', ['khu du lịch bò cạp vàng']],
  ['vuon-xoai', ['khu du lịch vườn xoài']],
  ['buu-long', ['khu du lịch bửu long', 'hồ long ẩn']],
  ['cat-tien', ['vườn quốc gia cát tiên', 'rừng cát tiên']],
  ['tri-an', ['hồ trị an', 'đập thủy điện trị an', 'thủy điện trị an']],
];

export function questionSetPhoto(title: string): PlacePhotoEntry | undefined {
  const words = ' ' + title.normalize('NFC').toLocaleLowerCase('vi').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
  const key = namedPlaces.find(([, aliases]) => aliases.some(name => words.includes(' ' + name + ' ')))?.[0];
  return key ? PLACE_PHOTOS[key] : undefined;
}
