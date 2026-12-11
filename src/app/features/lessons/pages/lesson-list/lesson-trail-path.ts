type TrailPoint = Readonly<{ x: number; y: number }>;
type TrailPosition = Readonly<{ column: number; span: number; shift: number; height: number; angle: number }>;

// Space the illustrations like pinned snapshots, with room for the route between them.
const positions: readonly TrailPosition[] = [
  { column: 2, span: 7, shift: 0, height: 178, angle: -1.1 },
  { column: 11, span: 7, shift: 61, height: 156, angle: .85 },
  { column: 20, span: 5, shift: 25, height: 147, angle: 1.25 },
  { column: 18, span: 6, shift: 18, height: 164, angle: .85 },
  { column: 10, span: 6, shift: 56, height: 151, angle: -1.05 },
  { column: 2, span: 6, shift: 13, height: 174, angle: -.8 },
  { column: 3, span: 6, shift: 17, height: 153, angle: 1.05 },
  { column: 11, span: 7, shift: 64, height: 176, angle: -.6 },
  { column: 20, span: 5, shift: 21, height: 148, angle: 1.05 },
  { column: 15, span: 7, shift: 24, height: 174, angle: -.7 },
];

export function getTrailPosition(index: number): TrailPosition {
  if (positions[index]) return positions[index];
  const row = Math.floor(index / 3);
  const stop = index % 3;
  return positions[(row % 2 === 0 ? 0 : 3) + stop];
}

/** One continuous route through the actual badge centers, after the layout has settled. */
export function buildTrailPath(points: readonly TrailPoint[], width: number, narrow: boolean): string {
  if (points.length < 2 || width <= 0) return '';
  const n = (value: number) => Math.round(value * 10) / 10;
  const xy = (x: number, y: number) => `${n(x)} ${n(y)}`;
  let path = 'M ' + xy(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const dy = b.y - a.y;
    if (narrow) {
      const sway = i % 2 === 0 ? -11 : 8;
      path += ` C ${xy(Math.max(3, a.x + sway), a.y + dy * .35)} ${xy(Math.max(3, b.x - sway), b.y - dy * .28)} ${xy(b.x, b.y)}`;
    } else if (i % 3 === 0) {
      const edge = i % 6 === 0 ? 7 : width - 7;
      const mid = (a.y + b.y) / 2;
      path += ` C ${xy(a.x + (edge - a.x) * .6, Math.max(2, a.y - 19))} ${xy(edge, a.y + dy * .18)} ${xy(edge, mid)}`;
      path += ` C ${xy(edge, b.y - dy * .18)} ${xy(b.x + (edge - b.x) * .58, b.y - 22)} ${xy(b.x, b.y)}`;
    } else {
      const dx = b.x - a.x;
      const lift = Math.min(39, Math.abs(dx) * .2);
      path += ` C ${xy(a.x + dx * .35, Math.max(2, a.y - lift))} ${xy(b.x - dx * .35, Math.max(2, b.y - lift))} ${xy(b.x, b.y)}`;
    }
  }
  return path;
}
