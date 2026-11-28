import { validCoordinates, type MapCoordinates } from '../models/map-position';

export const TRAVEL_MODES = {
  car: { label: 'Ô tô', google: 'driving' },
  bike: { label: 'Xe đạp', google: 'bicycling' },
  foot: { label: 'Đi bộ', google: 'walking' },
} as const;

export type TravelMode = keyof typeof TRAVEL_MODES;
export const MAX_ROUTE_POINTS = 5;
const provider = 'https://routing.openstreetmap.de';
const kilometreFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
let nextRequestAt = 0;

export interface RouteLeg {
  distance: number;
  duration: number;
}

export interface RoadRoute extends RouteLeg {
  shape: readonly MapCoordinates[];
  legs: readonly RouteLeg[];
  largestSnapMeters: number;
}

export class RouteProblem extends Error {}

function isLeg(value: unknown): value is RouteLeg {
  if (!value || typeof value !== 'object') return false;
  const { distance, duration } = value as Partial<RouteLeg>;
  return typeof distance === 'number' && Number.isFinite(distance) && distance >= 0
    && typeof duration === 'number' && Number.isFinite(duration) && duration >= 0;
}

function readRoute(value: unknown, pointCount: number): RoadRoute {
  const body = value as {
    code?: string;
    routes?: Array<RouteLeg & { legs?: RouteLeg[]; geometry?: { type?: string; coordinates?: unknown[] } }>;
    waypoints?: Array<{ distance?: number } | null>;
  } | null;
  if (body?.code === 'NoRoute' || body?.code === 'NoSegment') {
    throw new RouteProblem('Chưa tìm được tuyến cho các điểm đã chọn. Hãy thử điểm gần đường hoặc đổi phương tiện.');
  }
  const route = body?.routes?.[0];
  if (body?.code !== 'Ok' || !route || !isLeg(route) || !Array.isArray(route.legs)
    || route.legs.length !== pointCount - 1 || !route.legs.every(isLeg)
    || route.geometry?.type !== 'LineString' || !Array.isArray(route.geometry.coordinates)
    || route.geometry.coordinates.length < 2 || route.geometry.coordinates.length > 25000) {
    throw new RouteProblem('Dịch vụ trả về tuyến chưa đầy đủ. Hãy thử lại hoặc mở Google Maps.');
  }
  const shape = route.geometry.coordinates.map(position => {
    if (!Array.isArray(position) || position.length !== 2) return null;
    const coordinates: MapCoordinates = [position[1], position[0]];
    return validCoordinates(coordinates) ? coordinates : null;
  });
  if (shape.some(point => point === null)) throw new RouteProblem('Dữ liệu tuyến chưa hợp lệ. Hãy thử lại hoặc mở Google Maps.');
  const largestSnapMeters = Array.isArray(body.waypoints)
    ? body.waypoints.reduce((max, point) => {
      const distance = point?.distance;
      return typeof distance === 'number' && Number.isFinite(distance) ? Math.max(max, distance) : max;
    }, 0) : 0;
  return {
    shape: shape.filter((point): point is MapCoordinates => point !== null),
    legs: route.legs.map(({ distance, duration }) => ({ distance, duration })),
    distance: route.distance,
    duration: route.duration,
    largestSnapMeters,
  };
}

export async function getRoadRoute(points: readonly MapCoordinates[], mode: TravelMode, signal: AbortSignal): Promise<RoadRoute> {
  if (points.length < 2 || points.length > MAX_ROUTE_POINTS || !points.every(validCoordinates)) {
    throw new RouteProblem('Hãy chọn từ hai đến năm điểm hợp lệ.');
  }
  const now = performance.now();
  const wait = Math.max(0, nextRequestAt - now);
  nextRequestAt = now + wait + 1100;
  if (wait) await new Promise<void>(resolve => setTimeout(resolve, wait));
  signal.throwIfAborted();

  const coordinates = points.map(([lat, lon]) => `${lon.toFixed(5)},${lat.toFixed(5)}`).join(';');
  const url = new URL(`/routed-${mode}/route/v1/driving/${coordinates}`, provider);
  url.search = new URLSearchParams({
    overview: 'simplified', geometries: 'geojson', steps: 'false', generate_hints: 'false',
  }).toString();
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
    credentials: 'omit',
    cache: 'no-store',
    referrerPolicy: 'strict-origin-when-cross-origin',
  });
  if (response.status === 429 || response.status >= 500) {
    throw new RouteProblem('Dịch vụ chỉ đường đang bận. Hãy thử lại sau hoặc mở Google Maps.');
  }
  return readRoute(await response.json(), points.length);
}

export function googleDirectionsUrl(origin: MapCoordinates | null, destinations: readonly MapCoordinates[], mode: TravelMode): string {
  const url = new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api', '1');
  url.searchParams.set('travelmode', TRAVEL_MODES[mode].google);
  if (origin) url.searchParams.set('origin', origin.join(','));
  url.searchParams.set('destination', destinations[destinations.length - 1].join(','));
  if (destinations.length > 1) url.searchParams.set('waypoints', destinations.slice(0, -1).map(point => point.join(',')).join('|'));
  return url.toString();
}

export function formatDistance(meters: number): string {
  return meters < 1000 ? `${Math.round(meters)} m` : `${kilometreFormat.format(meters / 1000)} km`;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return 'Dưới 1 phút';
  const minutes = Math.round(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return [hours ? `${hours} giờ` : '', remainder ? `${remainder} phút` : ''].filter(Boolean).join(' ');
}
