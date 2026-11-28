import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { distanceInMeters, validCoordinates, type MapCoordinates } from '../models/map-position';

export class MapLocationError extends Error {}

const locationDenied = 'Em chưa cấp quyền vị trí. Có thể cấp quyền trong cài đặt của trình duyệt.';

/** One location reading for the open map, shared by the marker and directions. */
@Injectable()
export class MapLocation {
  private readonly lifetime = inject(DestroyRef);
  private readonly coordinates = signal<MapCoordinates | null>(null);
  private readonly waiting = signal(false);
  private readonly message = signal('');
  private readonly access = signal<PermissionState | undefined>(undefined);
  private permissionStatus?: PermissionStatus;
  private pending?: { controller: AbortController; promise: Promise<MapCoordinates> };

  readonly position = this.coordinates.asReadonly();
  readonly locating = this.waiting.asReadonly();
  readonly error = this.message.asReadonly();
  readonly permission = this.access.asReadonly();

  distanceTo(destination: MapCoordinates): number | null {
    const position = this.position();
    return position ? distanceInMeters(position, destination) : null;
  }

  constructor() {
    this.lifetime.onDestroy(() => {
      this.permissionStatus?.removeEventListener('change', this.onPermissionChange);
      this.pending?.controller.abort();
    });
  }

  async observePermission(): Promise<void> {
    if (!navigator.permissions?.query) return;
    try {
      const status = await navigator.permissions.query({ name: 'geolocation' });
      if (this.lifetime.destroyed) return;
      this.permissionStatus = status;
      status.addEventListener('change', this.onPermissionChange);
      this.updatePermission(false);
    } catch {
      // Browsers with no geolocation permission query still support the location button.
    }
  }

  locate(): Promise<MapCoordinates> {
    if (this.pending) return this.pending.promise;
    const controller = new AbortController();
    this.waiting.set(true);
    this.message.set('');
    const promise = this.readPosition(controller.signal).then(position => {
      controller.signal.throwIfAborted();
      if (this.permissionStatus?.state === 'denied') {
        this.access.set('denied');
        throw new MapLocationError(locationDenied);
      }
      this.access.set('granted');
      this.coordinates.set(position);
      return position;
    }).catch(error => {
      if (!controller.signal.aborted) {
        this.coordinates.set(null);
        this.message.set(error instanceof MapLocationError ? error.message : 'Chưa lấy được vị trí. Hãy thử lại.');
      }
      throw error;
    }).finally(() => {
      if (this.pending?.controller === controller) {
        this.pending = undefined;
        this.waiting.set(false);
      }
    });
    this.pending = { controller, promise };
    return promise;
  }

  private readonly onPermissionChange = (): void => this.updatePermission(true);

  private updatePermission(changed: boolean): void {
    const state = this.permissionStatus?.state;
    if (!state) return;
    const previous = this.access();
    this.access.set(state);
    if (state === 'granted') {
      if (!this.coordinates()) void this.locate().catch(() => undefined);
    } else if (state === 'denied' || changed || previous === 'granted') {
      const message = state === 'denied' ? locationDenied : 'Quyền vị trí đã thay đổi.';
      const pending = this.pending;
      this.pending = undefined;
      this.waiting.set(false);
      pending?.controller.abort(new MapLocationError(message));
      this.coordinates.set(null);
      if (pending) this.message.set(message);
      else if (previous === 'granted') this.message.set('');
    }
  }

  private readPosition(signal: AbortSignal): Promise<MapCoordinates> {
    const geolocation = navigator.geolocation;
    if (!geolocation) return Promise.reject(new MapLocationError('Trình duyệt chưa hỗ trợ xác định vị trí ở đây.'));

    return new Promise((resolve, reject) => {
      const aborted = () => reject(signal.reason);
      signal.addEventListener('abort', aborted, { once: true });
      const complete = () => signal.removeEventListener('abort', aborted);
      geolocation.getCurrentPosition(({ coords }) => {
        complete();
        if (signal.aborted) return;
        // Map display and route origin only need roughly ten-metre precision.
        const position: MapCoordinates = [Number(coords.latitude.toFixed(4)), Number(coords.longitude.toFixed(4))];
        if (validCoordinates(position)) resolve(position);
        else reject(new MapLocationError('Chưa xác định được vị trí. Hãy thử lại.'));
      }, error => {
        complete();
        if (signal.aborted) return;
        if (error.code === 1) this.access.set('denied');
        reject(new MapLocationError(error.code === 1
          ? locationDenied
          : 'Chưa lấy được vị trí. Hãy kiểm tra thiết bị rồi thử lại.'));
      }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 20000 });
    });
  }
}
