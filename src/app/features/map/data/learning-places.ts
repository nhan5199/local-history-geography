import type { MapCoordinates } from '../models/map-position';
import { CITY_ATTRACTIONS } from './city-attractions';

export const PLACE_TOPICS = {
  nature: { label: 'Địa lý', color: '#267058' },
  history: { label: 'Lịch sử', color: '#9c4735' },
  culture: { label: 'Văn hóa', color: '#634899' },
  recreation: { label: 'Vui chơi', color: '#276683' },
} as const;

export type PlaceTopic = keyof typeof PLACE_TOPICS;

export interface LearningPlace {
  id: string;
  name: string;
  topic: PlaceTopic;
  coordinates: MapCoordinates;
  regionId: string;
  description: string;
  source: { name: string; url: string };
  keywords?: string;
}

export const LEARNING_PLACES: readonly LearningPlace[] = [
  ...CITY_ATTRACTIONS,
  {
    id: 'bau-sau', name: 'Bàu Sấu', topic: 'nature', coordinates: [11.46667, 107.38333], regionId: '26119',
    keywords: 'Cát Tiên đất ngập nước cá sấu Ramsar',
    description: 'Bàu Sấu là vùng đất ngập nước trong Vườn quốc gia Cát Tiên. Khu vực được ghi vào danh sách Ramsar năm 2005 để bảo tồn các sinh cảnh nước ngọt.',
    source: { name: 'Công ước về Đất ngập nước', url: 'https://www.ramsar.org/news/viet-nam-names-its-second-ramsar-site' },
  },
  {
    id: 'tri-an', name: 'Đập Trị An', topic: 'nature', coordinates: [11.10528, 106.98389], regionId: '26170',
    keywords: 'hồ Trị An thủy điện sông Đồng Nai',
    description: 'Đập Trị An ngăn dòng sông Đồng Nai tạo thành hồ chứa. Nước từ hồ giúp nhà máy phát điện và cung cấp nước cho vùng hạ lưu.',
    source: { name: 'Tập đoàn Điện lực Việt Nam', url: 'https://www.evn.com.vn/d6/news/Thuy-dien-Tri-An-Dau-an-huu-nghi-Viet-Nga-6-12-23853.aspx' },
  },
  {
    id: 'ba-ra', name: 'Núi Bà Rá', topic: 'nature', coordinates: [11.81712, 106.99993], regionId: '25217',
    keywords: 'Phước Long Thác Mơ Bình Phước',
    description: 'Núi Bà Rá nằm ở Phước Long, gần hồ Thác Mơ. Khu bảo vệ cảnh quan gìn giữ rừng trên núi và các sinh cảnh quanh chân núi.',
    source: { name: 'Cổng thông tin đa dạng sinh học', url: 'https://nbca.gov.vn/khu-bao-ve-canh-quan-nui-ba-ra-binh-phuoc/' },
  },
  {
    id: 'tran-bien', name: 'Văn miếu Trấn Biên', topic: 'culture', coordinates: [10.96472, 106.80139], regionId: '26041',
    keywords: 'Biên Hòa Bửu Long hiếu học',
    description: 'Văn miếu được dựng lần đầu năm 1715. Nơi đây gợi nhớ truyền thống hiếu học và tôn vinh những người có đóng góp cho văn hóa, giáo dục.',
    source: { name: 'Thư viện Đồng Nai', url: 'https://thuvien.dongnai.gov.vn/trangtin/diachiDN/Lists/Posts/Post.aspx?ID=111&List=4ec2c073-99ac-47d8-b9ae-2dbe43169359' },
  },
  {
    id: 'hang-gon', name: 'Mộ cự thạch Hàng Gòn', topic: 'history', coordinates: [10.86434, 107.23073], regionId: '26113',
    keywords: 'khảo cổ Long Khánh mả ông đá',
    description: 'Năm 1927, người ta phát hiện hầm mộ cổ được ghép từ những tấm đá lớn. Di tích giúp các nhà khảo cổ tìm hiểu cách người xưa chế tác và dựng đá.',
    source: { name: 'Cục Di sản văn hóa', url: 'https://dsvh.gov.vn/di-tich-khao-co-mo-cu-thach-hang-gon-1285' },
  },
  {
    id: 'ta-thiet', name: 'Căn cứ Tà Thiết', topic: 'history', coordinates: [11.74779, 106.47195], regionId: '25294',
    keywords: 'Lộc Thành Lộc Ninh Bình Phước',
    description: 'Căn cứ Tà Thiết được xây dựng từ năm 1973 trong rừng Lộc Thành. Nơi đây từng là nơi làm việc của Bộ Chỉ huy Miền và nay là di tích lịch sử quốc gia đặc biệt.',
    source: { name: 'Cổng thông tin Đồng Nai', url: 'https://dongnai.gov.vn/vi/news/Du-lich-Dong-Nai/du-lich-dong-nai-lich-su-tam-linh-giai-tri-trong-mot-hanh-trinh-55420.html' },
  },
];

export function googleMapsPlaceUrl(place: LearningPlace): string {
  const query = encodeURIComponent(`${place.name}, Đồng Nai, Việt Nam`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}
