import type { LearningPlace } from './learning-places';

const cityTourism = {
  name: 'Cổng thông tin Đồng Nai',
  url: 'https://dongnai.gov.vn/vi/news/Du-lich-Dong-Nai/thanh-pho-dong-nai-don-hon-190-ngan-luot-khach-du-lich-trong-ky-nghi-le-61349.html',
};
const waterfallSource = {
  name: 'Cổng thông tin Đồng Nai',
  url: 'https://dongnai.gov.vn/vi/news/chuong-trinh-ke-hoach-phat-trien-ktxh/du-lich-dong-nai-nhieu-thac-dep-noi-tieng-9276.html',
};
const buDangSource = {
  name: 'Thông tin du lịch Bình Phước',
  url: 'https://binhphuoc.gov.vn/vi/dukhach/diem-tham-quan/Bo-ba-diem-den-hap-dan-Thac-Dung-soc-Bom-Bo-trang-co-Bu-Lach-81.html',
};

export const CITY_ATTRACTIONS: readonly LearningPlace[] = [
  {
    id: 'buu-long', name: 'Khu du lịch Bửu Long', topic: 'recreation', regionId: '26041', coordinates: [10.963, 106.79441],
    keywords: 'Hồ Long Ẩn Long Vân Biên Hòa danh thắng',
    description: 'Bửu Long có hồ Long Ẩn, vách đá và những dải cây xanh. Quan sát mặt hồ và các vách đá để tìm hiểu cảnh quan hình thành qua quá trình khai thác đá.',
    source: { name: 'Kho dữ liệu Văn hóa số Quốc gia', url: 'https://cdt.gov.vn/data/khu-du-lich-buu-long' },
  },
  {
    id: 'giang-dien', name: 'Thác Giang Điền', topic: 'nature', regionId: '26248', coordinates: [10.91947, 106.98736],
    keywords: 'thác nước Trảng Bom dã ngoại',
    description: 'Dòng nước ở Giang Điền tỏa qua nhiều tảng đá, tạo thành các dải thác thấp và rộng. Khu vực quanh thác là một điểm tham quan sinh thái.',
    source: { name: 'Thư viện Đồng Nai', url: 'https://thuvien.dongnai.gov.vn/trangtin/diachiDN/Lists/Posts/Post.aspx?ID=109&List=4ec2c073-99ac-47d8-b9ae-2dbe43169359' },
  },
  {
    id: 'suoi-mo', name: 'Khu du lịch Suối Mơ', topic: 'recreation', regionId: '26116', coordinates: [11.23102, 107.44024],
    keywords: 'Suối Mơ Tân Phú Trà Cổ công viên hồ nước',
    description: 'Suối Mơ là điểm tham quan ở Tân Phú, có không gian cây xanh và khu vui chơi bên mặt nước.',
    source: { name: 'Cổng thông tin Đồng Nai', url: 'https://dongnai.gov.vn/vi/news/Du-lich-Dong-Nai/du-lich-dong-nai-trong-hanh-trinh-dinh-vi-thuong-hieu-du-lich-xanh-ben-vung-57698.html' },
  },
  {
    id: 'chua-chan', name: 'Núi Chứa Chan', topic: 'nature', regionId: '26425', coordinates: [10.94111, 107.37937],
    keywords: 'núi Gia Lào núi Gia Ray Xuân Lộc chùa Bửu Quang',
    description: 'Núi Chứa Chan còn được gọi là núi Gia Lào. Đây là danh thắng ở Xuân Lộc. Ghim đánh dấu đỉnh núi.',
    source: { name: 'Thông tin xã Xuân Lộc', url: 'https://xuanloc.dongnai.gov.vn/vi/news/thong-tin-quy-hoach/phe-duyet-dieu-chinh-quy-hoach-1-500-khu-vuc-dinh-nui-chua-chan-1483.html' },
  },
  {
    id: 'soc-bom-bo', name: 'Khu bảo tồn Sóc Bom Bo', topic: 'culture', regionId: '25405', coordinates: [11.8388, 107.1942],
    keywords: "Sóc Bom Bo S’tiêng Xtiêng Bù Đăng văn hóa cồng chiêng",
    description: 'Khu bảo tồn lưu giữ văn hóa của người S’tiêng. Em có thể tìm hiểu nghề truyền thống và sinh hoạt cộng đồng qua tư liệu tại đây.',
    source: { name: 'Di sản Bù Đăng', url: 'https://disanbudang.com/heritage/khu-bao-ton-soc-bom-bo/' },
  },
  {
    id: 'bu-gia-map', name: 'Vườn quốc gia Bù Gia Mập', topic: 'nature', regionId: '25222', coordinates: [12.08724, 107.15652],
    keywords: 'rừng thôn Bù Lu Bình Phước bảo tồn',
    description: 'Vườn quốc gia bảo vệ những khu rừng và các loài sinh vật sống trong rừng. Ghim đánh dấu khu ban quản lý ở Bù Gia Mập.',
    source: { name: 'Sở Văn hóa, Thể thao và Du lịch Đồng Nai', url: 'https://svhttdl.dongnai.gov.vn/vi/news/du-lich/vuon-quoc-gia-bu-gia-map-du-dieu-kien-kinh-doanh-cac-san-pham-du-lich-co-nguy-co-anh-huong-den-tinh-mang-suc-khoe-cua-khach-du-lich-308.html' },
  },
  {
    id: 'cat-tien', name: 'Vườn quốc gia Cát Tiên', topic: 'nature', regionId: '26119', coordinates: [11.42337, 107.42204],
    keywords: 'Nam Cát Tiên rừng Đồng Nai sinh quyển bảo tồn',
    description: 'Cát Tiên có rừng đất thấp và nhiều sinh cảnh khác nhau. Ghim đánh dấu khu trụ sở Nam Cát Tiên bên sông Đồng Nai.',
    source: { name: 'Kho dữ liệu Văn hóa số Quốc gia', url: 'https://cdt.gov.vn/data/vuon-quoc-gia-cat-tien' },
  },
  {
    id: 'da-ba-chong', name: 'Đá Ba Chồng', topic: 'nature', regionId: '26206', coordinates: [11.19079, 107.3484],
    keywords: 'Định Quán núi đá địa chất đá hoa cương danh thắng',
    description: 'Các khối đá lớn xếp chồng lên nhau giữa khu dân cư Định Quán. Hình dáng của chúng là một ví dụ về cảnh quan đá bị bào mòn theo thời gian.',
    source: { name: 'Thư viện Đồng Nai', url: 'https://books.thuviendongnai.gov.vn/greenstone3/library/sites/localsite/collect/books201/index/assoc/HASHc5db.dir/doc.pdf' },
  },
  {
    id: 'thac-mai', name: 'Thác Mai – Bàu Nước Sôi', topic: 'nature', regionId: '26206', coordinates: [11.05468, 107.40045],
    keywords: 'Gia Canh Định Quán thác nước suối nóng rừng',
    description: 'Thác Mai chảy qua các ghềnh đá trong rừng Định Quán. Bàu Nước Sôi là điểm nước nóng tự nhiên trong cùng khu du lịch. Ghim đánh dấu khu vực thác.',
    source: { name: 'Cổng thông tin Đồng Nai', url: 'https://dongnai.gov.vn/vi/news/Du-lich-Dong-Nai/ve-dong-nai-kham-pha-nhung-dong-thac-dep-14386.html' },
  },
  {
    id: 'da-han', name: 'Thác Đá Hàn', topic: 'nature', regionId: '26248', coordinates: [10.98956, 107.01472],
    keywords: 'Trảng Bom Sông Trầu thác nước sinh thái',
    description: 'Thác Đá Hàn là điểm tham quan có suối, các bãi đá và nhiều cây xanh ở khu vực Trảng Bom.',
    source: waterfallSource,
  },
  {
    id: 'vuon-xoai', name: 'Khu du lịch Vườn Xoài', topic: 'recreation', regionId: '26377', coordinates: [10.91894, 106.93336],
    keywords: 'Phước Tân sinh thái vườn thú',
    description: 'Vườn Xoài là khu du lịch sinh thái ở Phước Tân, có khu tham quan động vật và các hoạt động ngoài trời.',
    source: cityTourism,
  },
  {
    id: 'son-tien', name: 'Công viên nước Sơn Tiên', topic: 'recreation', regionId: '26380', coordinates: [10.87485, 106.87036],
    keywords: 'The Amazing Bay Vịnh Kỳ Diệu Long Hưng An Hòa',
    description: 'Vịnh Kỳ Diệu, còn gọi là The Amazing Bay, là công viên nước thuộc khu du lịch Sơn Tiên.',
    source: cityTourism,
  },
  {
    id: 'bo-cap-vang', name: 'Khu du lịch Bò Cạp Vàng', topic: 'recreation', regionId: '26491', coordinates: [10.65869, 106.85616],
    keywords: 'Bọ Cạp Vàng Nhơn Trạch Đại Phước dã ngoại sông',
    description: 'Bò Cạp Vàng là khu dã ngoại sinh thái ven sông, có các hoạt động ngoài trời và trò chơi dưới nước.',
    source: { name: 'Khu du lịch Bò Cạp Vàng', url: 'https://bocapvang.net/lien-he/' },
  },
  {
    id: 'dao-o', name: 'Đảo Ó – Đồng Trường', topic: 'nature', regionId: '26170', coordinates: [11.11174, 107.10341],
    keywords: 'Đảo chim Ó hồ Trị An Vĩnh An Vĩnh Cửu',
    description: 'Hai đảo nằm giữa hồ Trị An, với cây xanh bao quanh. Ghim đánh dấu vị trí trên đảo. Để đến đảo cần đi đường thủy.',
    source: { name: 'Liên hiệp các tổ chức hữu nghị Đồng Nai', url: 'https://dufo.dongnai.gov.vn/Pages/newsdetail.aspx?CatId=96&NewsId=2118' },
  },
  {
    id: 'dai-giac', name: 'Chùa Đại Giác', topic: 'culture', regionId: '26041', coordinates: [10.9328, 106.8276],
    keywords: 'Đại Giác cổ tự Cù lao Phố Hiệp Hòa Biên Hòa',
    description: 'Chùa Đại Giác là một ngôi chùa cổ trên Cù lao Phố. Em có thể tìm hiểu ngôi chùa cùng câu chuyện về cư dân hai bên dòng Đồng Nai.',
    source: { name: 'Thư viện Đồng Nai', url: 'https://thuvien.dongnai.gov.vn/trangtin/diachiDN/Lists/Posts/Post.aspx?ID=99&List=4ec2c073-99ac-47d8-b9ae-2dbe43169359' },
  },
  {
    id: 'bu-lach', name: 'Trảng cỏ Bù Lạch', topic: 'nature', regionId: '25402', coordinates: [11.8064, 107.3552],
    keywords: 'trảng cỏ Bù Đăng Thọ Sơn đồng cỏ hồ',
    description: 'Bù Lạch có các bãi cỏ tự nhiên xen với bàu nước và rừng. Em có thể quan sát sự chuyển tiếp giữa mặt nước, đồng cỏ và cây rừng.',
    source: { name: 'Di sản Bù Đăng', url: 'https://disanbudang.com/heritage/trang-co-bu-lach/' },
  },
  {
    id: 'thac-dung', name: 'Thác Đứng', topic: 'nature', regionId: '25396', coordinates: [11.77626, 107.21526],
    keywords: 'Bù Đăng Đoàn Kết thác nước',
    description: 'Thác Đứng ở khu vực Bù Đăng, nơi dòng nước đổ xuống qua những khối đá tạo thành vách thác.',
    source: buDangSource,
  },
  {
    id: 'tuong-dai-dong-xoai', name: 'Tượng đài Chiến thắng Đồng Xoài', topic: 'history', regionId: '25195', coordinates: [11.5369, 106.89617],
    keywords: 'Đồng Xoài Bình Phước Tân Phú Quốc lộ 14 di tích',
    description: 'Tượng đài trên Quốc lộ 14 là di tích lịch sử quốc gia, có khu trưng bày và phù điêu kể lại những sự kiện của vùng Đồng Xoài.',
    source: { name: 'Báo và Phát thanh Truyền hình Bình Phước', url: 'https://baobinhphuoc.com.vn/news/20/164141/bptv-goi-y-5-diem-den-thu-vi-tai-dong-xoai' },
  },
];
