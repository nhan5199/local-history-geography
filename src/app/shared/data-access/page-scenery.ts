export interface PageScenery {
  id: string;
  imageUrl: string;
  label: string;
  author?: string;
  sourceUrl?: string;
  license?: string;
  licenseUrl?: string;
}

type Landscape = 'forest' | 'lake' | 'garden' | 'hills' | 'river';

/** Original decorative art, varied deterministically; never a geographic reconstruction. */
export function illustratedScenery(id: string, theme: Landscape = 'forest'): PageScenery {
  const seed = [...id].reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 7);
  const hue = { forest: 150, lake: 188, garden: 95, hills: 265, river: 172 }[theme];
  const shift = seed % 110;
  const trees = Array.from({ length: 13 }, (_, index) => {
    const x = (index * 137 + shift) % 1600;
    const y = 345 + (index * 23 + seed) % 120;
    const scale = .6 + ((index + seed) % 8) / 10;
    return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M0 0v125" stroke="#597358" stroke-width="9"/><ellipse cy="-12" rx="45" ry="67" fill="hsl(${hue - 20} 27% ${46 + index % 3 * 7}%)"/><ellipse cx="-14" cy="-27" rx="22" ry="33" fill="#ffffff" opacity=".12"/></g>`;
  }).join('');
  const water = theme === 'lake' || theme === 'river'
    ? '<path d="M0 465Q380 370 800 490T1600 450V800H0Z" fill="#9ad5da"/><path d="M160 535h200m160 70h310m240-90h250" stroke="#e5f6ee" stroke-width="5" stroke-linecap="round"/>'
    : '<path d="M760 420Q1060 505 650 650T850 800" fill="none" stroke="#f3dfb3" stroke-width="65"/>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 800"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="hsl(${hue} 48% 85%)"/><stop offset="1" stop-color="#fff4da"/></linearGradient></defs><path fill="url(#sky)" d="M0 0h1600v800H0z"/><circle cx="${1200 - shift * 2}" cy="135" r="64" fill="#ffe5a3"/><g fill="#fff" opacity=".65"><ellipse cx="330" cy="125" rx="130" ry="26"/><ellipse cx="1200" cy="230" rx="140" ry="24"/></g><path d="M0 385Q${240 + shift} 110 590 360T1140 305 1600 350V800H0Z" fill="hsl(${hue} 25% 69%)"/><path d="M0 490Q340 255 760 430T1600 390V800H0Z" fill="hsl(${hue - 25} 29% 77%)"/>${trees}${water}<path d="M0 680Q280 550 540 700T1100 680 1600 650V800H0Z" fill="hsl(${hue - 25} 30% 65%)"/><g fill="#fff0c8"><circle cx="180" cy="705" r="5"/><circle cx="210" cy="683" r="4"/><circle cx="1370" cy="730" r="5"/></g></svg>`;
  return { id, imageUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, label: 'Thiên nhiên minh họa' };
}

const commons = 'https://commons.wikimedia.org/wiki/File:';
export const REGION_SCENERY: Readonly<Record<string, PageScenery>> = {
  '26170': { id: 'tri-an', imageUrl: '/scenery/tri-an.jpg', label: 'Hồ và đập thủy điện Trị An', author: 'MinhVN123', sourceUrl: `${commons}Tri_An_Hydroelectric_Dam_And_Its_Reservoir.jpg`, license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  '26122': { id: 'cat-tien', imageUrl: '/scenery/cat-tien.jpg', label: 'Rừng Vườn quốc gia Cát Tiên', author: 'Vyacheslav Argenberg', sourceUrl: `${commons}Cat_Tien_Park,_Vietnam,_tropical_forest.jpg`, license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' },
  '26041': { id: 'buu-long', imageUrl: '/scenery/buu-long.jpg', label: 'Bửu Long, Biên Hòa', author: 'Lam Tr Th', sourceUrl: `${commons}B%E1%BB%ADu_Long,_Bien_Hoa,_Dong_Nai,_Vietnam_-_panoramio_(1).jpg`, license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
};

export function regionScenery(id: string): PageScenery {
  return REGION_SCENERY[id] ?? illustratedScenery(`region-${id}`, ['forest', 'lake', 'garden', 'hills', 'river'][Number(id) % 5] as Landscape);
}

const CATALOG_SCENERY: Readonly<Record<string, PageScenery>> = {
  '/lessons': illustratedScenery('lessons', 'forest'),
  '/books': illustratedScenery('books', 'garden'),
  '/questions': illustratedScenery('questions', 'river'),
  '/games': illustratedScenery('games', 'hills'),
  '/panorama': illustratedScenery('panorama', 'lake'),
};

export function routeScenery(url: string): PageScenery | null {
  const [path] = url.split(/[?#]/);
  const regionId = /^\/regions\/(\d+)(?:\/explore)?$/.exec(path)?.[1];
  if (regionId) return regionScenery(regionId);
  const catalog = CATALOG_SCENERY[path];
  // A region-filtered catalog keeps its own visual identity and locality context.
  const filter = new URLSearchParams(url.split('?')[1]?.split('#')[0]).get('region');
  return catalog && filter && /^\d+$/.test(filter)
    ? illustratedScenery(`${catalog.id}-region-${filter}`, 'river') : catalog ?? null;
}
