import type { LearningPlace } from './learning-places';
import { projectCoordinates } from './map-projection';
import type { MapPosition } from '../models/map-position';

export interface PlaceMarker {
  id: string;
  places: readonly LearningPlace[];
  position: MapPosition;
}

export function clusterPlaces(places: readonly LearningPlace[], separation: number, active?: LearningPlace): PlaceMarker[] {
  const markers: PlaceMarker[] = [];
  for (const place of places) {
    if (place === active) continue;
    const position = projectCoordinates(place.coordinates);
    const cluster = markers.find(marker => Math.hypot(
      marker.position.x - position.x, marker.position.y - position.y,
    ) < separation);
    if (cluster) {
      const size = cluster.places.length;
      cluster.position = {
        x: (cluster.position.x * size + position.x) / (size + 1),
        y: (cluster.position.y * size + position.y) / (size + 1),
      };
      cluster.places = [...cluster.places, place];
    } else {
      markers.push({ id: place.id, places: [place], position });
    }
  }
  if (active && places.includes(active)) {
    markers.push({ id: active.id, places: [active], position: projectCoordinates(active.coordinates) });
  }
  return markers;
}
