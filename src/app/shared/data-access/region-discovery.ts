import { computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { RegionCatalog } from '../../features/map/data-access/region-catalog';
import type { MapRegion } from '../../features/map/models/map-region';

export function normalizeRegionText(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLocaleLowerCase('vi').trim();
}

export function matchesRegion(item: { regionIds?: readonly string[] }, text: string, filter: string, regions: readonly MapRegion[]): boolean {
  if (!filter) return true;
  const region = regions.find(region => region.id === filter);
  if (item.regionIds?.length && region) return item.regionIds.includes(filter);
  if (item.regionIds?.includes(filter)) return true;
  const term = normalizeRegionText(region?.name ?? filter);
  // Whole names avoid matching e.g. An Bình against Tân Bình.
  const normalized = ` ${normalizeRegionText(text).replace(/[^a-z0-9]+/g, ' ')} `;
  return normalized.includes(` ${term.replace(/[^a-z0-9]+/g, ' ')} `);
}

/** One instance per catalog; the URL owns state and browser back/forward. */
export class RegionDiscovery {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly catalog = inject(RegionCatalog);
  private readonly params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  readonly value = computed(() => this.params().get('region') ?? '');
  readonly region = computed(() => this.catalog.regions().find(region => region.id === this.value()));
  readonly label = computed(() => this.region()?.name ?? this.value());

  set(value: string): void {
    void this.router.navigate([], { relativeTo: this.route, queryParams: { region: value || null }, queryParamsHandling: 'merge', replaceUrl: true });
  }

  matches(item: { regionIds?: readonly string[] }, text: string): boolean {
    return matchesRegion(item, text, this.value(), this.catalog.regions());
  }
}
