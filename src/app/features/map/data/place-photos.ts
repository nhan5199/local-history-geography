export interface PlacePhotoEntry {
  src: string;
  alt: string;
  sourceUrl: string;
  author: string;
  license: string;
  licenseUrl: string;
  portrait?: boolean;
  objectPosition?: string;
}

export const PLACE_PHOTOS: Readonly<Partial<Record<string, PlacePhotoEntry>>> = {
  'buu-long': {
    src: '/places/buu-long.webp', alt: 'Cầu đi bộ và núi đá bên hồ Long Ẩn ở khu du lịch Bửu Long',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:H%E1%BB%93_Long_%E1%BA%A8n_-_10398247865.jpg',
    author: 'Bem photography:', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
  },
  'bo-cap-vang': {
    src: '/places/bo-cap-vang.webp', alt: 'Nhà mái lá ven mặt nước ở khu du lịch Bò Cạp Vàng',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:KDL_B%C3%B2_C%E1%BA%A1p_V%C3%A0ng.jpg',
    author: 'Prenn', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  'vuon-xoai': {
    src: '/places/vuon-xoai.webp', alt: 'Hồ chèo thuyền trong khu du lịch Vườn Xoài',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ph%C6%B0%E1%BB%9Bc_T%C3%A2n,_Bien_Hoa,_Dong_Nai,_Vietnam_-_panoramio_(1).jpg',
    author: 'Lam Tr Th', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  'cat-tien': {
    src: '/scenery/cat-tien.jpg', alt: 'Rừng nhiệt đới ở Vườn quốc gia Cát Tiên',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cat_Tien_Park,_Vietnam,_tropical_forest.jpg',
    author: 'Vyacheslav Argenberg', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  },
  'tri-an': {
    src: '/scenery/tri-an.jpg', alt: 'Đập thủy điện Trị An và hồ chứa nhìn từ trên cao',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tri_An_Hydroelectric_Dam_And_Its_Reservoir.jpg',
    author: 'MinhVN123', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
  'ba-ra': {
    src: '/places/ba-ra.webp', alt: 'Núi Bà Rá nhìn từ xa lúc hoàng hôn',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:M%E1%BB%99t_g%C3%B3c_nh%C3%ACn_%C4%91%E1%BA%B9p_v%E1%BB%81_n%C3%BAi_B%C3%A0_R%C3%A1.jpg',
    author: 'Playmarble', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  'bau-sau': {
    src: '/places/bau-sau.webp', alt: 'Thuyền nhỏ giữa vùng đất ngập nước Bàu Sấu',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cat_Tien_Nat_Park_C_2021-11-06_by_1April1950.jpg',
    author: '1April1950', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  'bu-lach': {
    src: '/places/bu-lach.webp', alt: 'Thảm cỏ và hàng cây ở Trảng cỏ Bù Lạch',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tr%E1%BA%A3ng_c%E1%BB%8F_B%C3%B9_L%E1%BA%A1ch_b%C3%ACnh_ph%C6%B0%E1%BB%9Bc_m%C3%B9a_kh%C3%B4_bu%E1%BB%95i_t%E1%BB%91i_-_panoramio.jpg',
    author: 'Lam Tr Th', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  'chua-chan': {
    src: '/places/chua-chan.webp', alt: 'Núi Chứa Chan nhìn qua cánh đồng',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chua_Chan_mount..JPG',
    author: 'Cheers!', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  'da-ba-chong': {
    src: '/places/da-ba-chong.webp', alt: 'Những tảng đá xếp chồng ở Định Quán', portrait: true,
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:%C4%90%C3%A1_ba_ch%E1%BB%93ng_%C4%90%E1%BB%8Bnh_Qu%C3%A1n_-_panoramio.jpg',
    author: 'ChieuTimViet', license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
  },
  'dai-giac': {
    src: '/places/dai-giac.webp', alt: 'Sân và cổng Chùa Đại Giác ở Cù lao Phố',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ch%C3%B9a_%C4%90%E1%BA%A1i_Gi%C3%A1c_(Bi%C3%AAn_H%C3%B2a).jpg',
    author: 'Bùi Thụy Đào Nguyên', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  'dao-o': {
    src: '/places/dao-o.webp', alt: 'Đảo Ó nhìn từ mặt hồ Trị An', objectPosition: '50% 82%',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:%C4%90%E1%BA%A3o_%C3%93_%E1%BB%9F_%C4%90%E1%BB%93ng_Nai_th9n2019_(h%E1%BB%93_Tr%E1%BB%8B_An)_(3).jpg',
    author: 'Phương Huy', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  'giang-dien': {
    src: '/places/giang-dien.webp', alt: 'Dải thác Giang Điền đổ xuống lòng suối',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:ThacGiangDien_TrangBom.jpg',
    author: 'Chuhien', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  'hang-gon': {
    src: '/places/hang-gon.webp', alt: 'Hòm đá ghép từ các phiến đá tại di tích mộ cự thạch Hàng Gòn',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:H%C3%A0ng_G%C3%B2n,_tx._Long_Kh%C3%A1nh,_%C4%90%E1%BB%93ng_Nai,_Vietnam_-_panoramio_(1).jpg',
    author: 'Lam Tr Th', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  'soc-bom-bo': {
    src: '/places/soc-bom-bo.webp', alt: 'Tượng Anh hùng Điểu Ong ở Khu bảo tồn Sóc Bom Bo', portrait: true,
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:%C4%90i%E1%BB%83u_Ong.jpg',
    author: 'Kieprongbuon812', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  'thac-dung': {
    src: '/places/thac-dung.webp', alt: 'Nước chảy qua vách đá ở Thác Đứng',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Th%C3%A1c_%C4%90%E1%BB%A9ng,_B%C3%B9_%C4%90%C4%83ng,_B%C3%ACnh_Ph%C6%B0%E1%BB%9Bc.jpg',
    author: 'Kieprongbuon812', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  'thac-mai': {
    src: '/places/thac-mai.webp', alt: 'Dòng nước và rặng cây trong khu Thác Mai – Bàu Nước Sôi',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Th%C3%A1c_Mai_Gia_Canh_B%C3%A0u_N%C6%B0%E1%BB%9Bc_S%C3%B4i_%C4%90%E1%BB%8Bnh_Qu%C3%A1n_-_panoramio_(7).jpg',
    author: 'Lam Tr Th', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  'tran-bien': {
    src: '/places/tran-bien.webp', alt: 'Nhà thờ chính Văn miếu Trấn Biên nhìn từ hồ Tịnh Quang',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Nh%C3%A0_th%E1%BB%9D_ch%C3%ADnh_V%C4%83n_mi%E1%BA%BFu_Tr%E1%BA%A5n_Bi%C3%AAn.jpg',
    author: 'Bùi Thụy Đào Nguyên', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
};
