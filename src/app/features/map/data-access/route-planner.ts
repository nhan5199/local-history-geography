import { DestroyRef, Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { MapLocation, MapLocationError } from './map-location';
import { MAX_ROUTE_POINTS, RouteProblem, getRoadRoute, googleDirectionsUrl, type RoadRoute, type TravelMode } from './road-directions';
import type { MapCoordinates } from '../models/map-position';

export const DEVICE_ORIGIN = 'device';
export const PINNED_POINT = 'map-point';

export interface RoutePoint {
  id: string;
  name: string;
  coordinates: MapCoordinates;
}

type PointSelection = RoutePoint | typeof DEVICE_ORIGIN | null;
type RouteState =
  | { kind: 'idle' | 'locating' | 'routing' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; route: RoadRoute; points: readonly RoutePoint[] };

export function pointLetter(index: number): string {
  return String.fromCharCode(65 + index);
}

function isPoint(selection: PointSelection): selection is RoutePoint {
  return selection !== null && selection !== DEVICE_ORIGIN;
}

function sameCoordinates(a: MapCoordinates, b: MapCoordinates): boolean {
  return a[0].toFixed(5) === b[0].toFixed(5) && a[1].toFixed(5) === b[1].toFixed(5);
}

function hasAdjacentDuplicates(points: readonly PointSelection[]): boolean {
  return points.some((point, index) => {
    const previous = points[index - 1];
    return index > 0 && isPoint(point) && isPoint(previous) && sameCoordinates(point.coordinates, previous.coordinates);
  });
}

/** Scoped to the open map. Only the explicit calculate action sends a route request. */
@Injectable()
export class RoutePlanner {
  private readonly location = inject(MapLocation);
  private pending?: AbortController;
  private readonly selections = signal<readonly PointSelection[]>([DEVICE_ORIGIN, null]);
  private readonly requestState = signal<RouteState>({ kind: 'idle' });
  private readonly selectedMode = signal<TravelMode>('car');
  private readonly selectedIndex = signal<number | null>(null);

  readonly points = this.selections.asReadonly();
  readonly state = this.requestState.asReadonly();
  readonly travelMode = this.selectedMode.asReadonly();
  readonly picking = this.selectedIndex.asReadonly();
  readonly busy = computed(() => ['locating', 'routing'].includes(this.state().kind));
  readonly ready = computed(() => {
    const state = this.state();
    return state.kind === 'ready' ? state : null;
  });
  readonly duplicate = computed(() => hasAdjacentDuplicates(this.points()));
  readonly canCalculate = computed(() => this.points().every(point => point !== null) && !this.duplicate());
  readonly mapPoints = computed(() => {
    const points = this.ready()?.points ?? this.points();
    return points.flatMap((point, index) => isPoint(point) ? [{ point, index }] : []);
  });
  readonly googleUrl = computed(() => {
    if (!this.canCalculate()) return null;
    const [origin, ...rest] = this.points();
    return googleDirectionsUrl(isPoint(origin) ? origin.coordinates : null,
      rest.filter(isPoint).map(point => point.coordinates), this.travelMode());
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.pending?.abort());
    effect(() => {
      const permission = this.location.permission();
      const state = this.state().kind;
      if (permission && permission !== 'granted' && this.points()[0] === DEVICE_ORIGIN
        && (state === 'routing' || state === 'ready')) {
        untracked(() => this.clearRequest());
      }
    });
  }

  planTo(place: RoutePoint): void {
    this.clearRequest();
    this.selections.set([DEVICE_ORIGIN, place]);
  }

  setTravelMode(mode: TravelMode): void {
    if (mode === this.travelMode()) return;
    this.clearRequest();
    this.selectedMode.set(mode);
  }

  setPoint(index: number, point: PointSelection): void {
    if (index < 0 || index >= this.points().length || (index > 0 && point === DEVICE_ORIGIN)) return;
    this.clearRequest();
    this.selections.update(points => points.map((old, position) => position === index ? point : old));
  }

  addStop(): void {
    if (this.points().length >= MAX_ROUTE_POINTS) return;
    this.clearRequest();
    this.selections.update(points => [...points, null]);
  }

  removeStop(index: number): void {
    if (index <= 0 || index >= this.points().length || this.points().length <= 2) return;
    this.clearRequest();
    this.selections.update(points => points.filter((_, position) => position !== index));
  }

  pick(index: number): void {
    this.selectedIndex.set(index === this.picking() ? null : index);
  }

  addFromMap(point: RoutePoint): void {
    const picked = this.picking();
    const empty = this.points().findIndex(selection => selection === null);
    if (picked !== null || empty !== -1) {
      this.setPoint(picked ?? empty, point);
      return;
    }
    const last = this.points().at(-1);
    if (!last || (isPoint(last) && sameCoordinates(last.coordinates, point.coordinates))) return;
    if (this.points().length >= MAX_ROUTE_POINTS) return;
    this.clearRequest();
    this.selections.update(points => [...points, point]);
  }

  clearRequest(): void {
    this.pending?.abort();
    this.pending = undefined;
    this.requestState.set({ kind: 'idle' });
    this.selectedIndex.set(null);
  }

  reset(): void {
    this.clearRequest();
    this.selections.set([DEVICE_ORIGIN, null]);
  }

  async calculate(): Promise<void> {
    if (this.busy() || !this.canCalculate()) return;
    const [origin, ...rest] = this.points();
    const destinations = rest.filter(isPoint);
    const mode = this.travelMode();
    const pending = new AbortController();
    this.pending = pending;
    this.selectedIndex.set(null);
    this.requestState.set({ kind: origin === DEVICE_ORIGIN ? 'locating' : 'routing' });
    try {
      const start = origin === DEVICE_ORIGIN
        ? { id: DEVICE_ORIGIN, name: 'Vị trí hiện tại', coordinates: await this.location.locate() }
        : origin;
      if (pending.signal.aborted || !start) return;
      if (origin === DEVICE_ORIGIN && this.location.permission() !== 'granted') {
        throw new MapLocationError('Quyền vị trí đã thay đổi.');
      }
      const points = [start, ...destinations];
      if (hasAdjacentDuplicates(points)) throw new RouteProblem('Điểm xuất phát và điểm kế tiếp đang trùng nhau.');
      this.requestState.set({ kind: 'routing' });
      const route = await getRoadRoute(points.map(point => point.coordinates), mode, pending.signal);
      if (!pending.signal.aborted) this.requestState.set({ kind: 'ready', route, points });
    } catch (error) {
      if (!pending.signal.aborted) this.requestState.set({
        kind: 'error',
        message: error instanceof MapLocationError ? error.message + ' Em có thể chọn một điểm xuất phát khác.'
          : error instanceof RouteProblem ? error.message : 'Chưa tải được tuyến đường. Hãy kiểm tra kết nối hoặc mở Google Maps.',
      });
    } finally {
      if (this.pending === pending) this.pending = undefined;
    }
  }
}
