import { Injectable, computed, signal } from '@angular/core';
import type { MapRegion } from '../models/map-region';

export interface MapData {
  viewBox: string;
  regions: MapRegion[];
  sourceUrl: string;
  updatedAt: string;
  boundaryDate: string;
}

export function isMapData(value: unknown): value is MapData {
  if (!value || typeof value !== 'object') return false;
  const data = value as Partial<MapData>;
  if (data.viewBox !== '0 0 900 900' || !Array.isArray(data.regions) || !data.regions.length ||
    typeof data.sourceUrl !== 'string' || !data.sourceUrl.startsWith('https://') ||
    typeof data.updatedAt !== 'string' || typeof data.boundaryDate !== 'string') return false;
  const ids = new Set<string>();
  return data.regions.every(region => {
    if (!region || typeof region.id !== 'string' || !region.id ||
      typeof region.name !== 'string' || !region.name ||
      !['Phường', 'Xã'].includes(region.type) || typeof region.path !== 'string' || !region.path ||
      !Number.isFinite(region.cx) || !Number.isFinite(region.cy) ||
      region.cx < 0 || region.cx > 900 || region.cy < 0 || region.cy > 900 || ids.has(region.id)) return false;
    ids.add(region.id);
    return true;
  });
}

@Injectable({ providedIn: 'root' })
export class RegionCatalog {
  private readonly data = signal<MapData | null>(null);
  readonly map = this.data.asReadonly();
  readonly regions = computed(() => this.map()?.regions ?? []);
  readonly state = signal<'idle' | 'loading' | 'ready' | 'error'>('idle');
  private pending?: Promise<void>;

  load(): Promise<void> {
    if (this.pending) return this.pending;
    this.state.set('loading');
    this.pending = (async () => {
      try {
        const response = await fetch(new URL('maps/dong-nai.json', document.baseURI));
        if (!response.ok) throw new Error('Map unavailable');
        const data: unknown = await response.json();
        if (!isMapData(data)) throw new Error('Invalid map');
        this.data.set(data);
        this.state.set('ready');
      } catch {
        this.state.set('error');
        this.pending = undefined;
      }
    })();
    return this.pending;
  }
}
