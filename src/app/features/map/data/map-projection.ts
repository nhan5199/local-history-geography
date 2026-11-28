import { DONG_NAI_PROJECTION } from '../config/dong-nai-projection';
import type { MapCoordinates, MapPosition } from '../models/map-position';

const { west, north, longitudeScale, scale, offsetX, offsetY } = DONG_NAI_PROJECTION;

export function projectCoordinates([latitude, longitude]: MapCoordinates): MapPosition {
  return {
    x: (longitude - west) * longitudeScale * scale + offsetX,
    y: (north - latitude) * scale + offsetY,
  };
}

export function unprojectCoordinates({ x, y }: MapPosition): MapCoordinates {
  return [north - (y - offsetY) / scale, west + (x - offsetX) / (longitudeScale * scale)];
}

export function mapExtent(points: readonly MapPosition[]) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const { x, y } of points) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  return { minX, minY, maxX, maxY, span: Math.max(maxX - minX, maxY - minY) };
}
