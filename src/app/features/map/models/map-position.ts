export type MapCoordinates = readonly [latitude: number, longitude: number];

export interface MapPosition {
  x: number;
  y: number;
}

export function validCoordinates(value: MapCoordinates): boolean {
  return Number.isFinite(value[0]) && Math.abs(value[0]) <= 90
    && Number.isFinite(value[1]) && Math.abs(value[1]) <= 180;
}

export function distanceInMeters([latA, lonA]: MapCoordinates, [latB, lonB]: MapCoordinates): number {
  const radians = Math.PI / 180;
  const haversine = Math.sin((latB - latA) * radians / 2) ** 2
    + Math.cos(latA * radians) * Math.cos(latB * radians) * Math.sin((lonB - lonA) * radians / 2) ** 2;
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(haversine)));
}
