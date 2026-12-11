import { Component, DestroyRef, ElementRef, HostListener, OnDestroy, OnInit, ViewChild, afterRenderEffect, computed, signal, inject, untracked, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { PublicCatalogContext } from '../../../../shared/data-access/public-catalog-context';
import { normalizeRegionText } from '../../../../shared/data-access/region-discovery';
import { COMPANION_CONFIG } from '../../../companion/config/companion.config';
import { AreaPreview, PreviewAnchor, previewPlacement } from '../../components/area-preview/area-preview';
import { MapDiscovery } from '../../components/map-discovery/map-discovery';
import { PlacePreview } from '../../components/place-preview/place-preview';
import { MapLocation } from '../../data-access/map-location';
import { RegionCatalog } from '../../data-access/region-catalog';
import { LEARNING_PLACES, PLACE_TOPICS, type LearningPlace } from '../../data/learning-places';
import { mapExtent, projectCoordinates, unprojectCoordinates } from '../../data/map-projection';
import { clusterPlaces, type PlaceMarker } from '../../data/place-markers';
import { DEVICE_ORIGIN, RoutePlanner, pointLetter } from '../../data-access/route-planner';
import { formatDistance, formatDuration } from '../../data-access/road-directions';
import type { MapCoordinates, MapPosition } from '../../models/map-position';
import type { MapRegion } from '../../models/map-region';
import { RegionDialog } from '../../components/region-dialog/region-dialog';

@Component({
  selector: 'app-map-page',
  imports: [AreaPreview, MapDiscovery, PlacePreview, RegionDialog],
  providers: [MapLocation, RoutePlanner],
  templateUrl: './map-page.html',
  styleUrl: './map-page.scss',
})
export class MapPage implements OnInit, OnDestroy {
  private readonly lifetime = inject(DestroyRef);
  private readonly publicContext = inject(PublicCatalogContext);
  private readonly catalog = inject(RegionCatalog);
  private readonly router = inject(Router);
  private readonly mapSvg = viewChild<ElementRef<SVGSVGElement>>('mapSvg');
  @ViewChild('mapStage') private mapStage?: ElementRef<HTMLDivElement>;
  @ViewChild('mapSearch') private mapSearch?: ElementRef<HTMLInputElement>;
  protected readonly discovery = viewChild(MapDiscovery);
  private readonly discoveryToggle = viewChild<ElementRef<HTMLButtonElement>>('discoveryToggle');
  protected readonly discoveryOpen = signal(false);

  readonly map = this.catalog.map;
  readonly loadState = this.catalog.state;
  readonly topics = PLACE_TOPICS;
  protected readonly location = inject(MapLocation);
  protected readonly miloImage = COMPANION_CONFIG.stillImageSrc;
  protected readonly planner = inject(RoutePlanner);
  protected readonly pointLetter = pointLetter;
  protected readonly formatDistance = formatDistance;
  protected readonly formatDuration = formatDuration;
  readonly query = signal('');
  readonly showSearchResults = signal(false);
  readonly dragging = signal(false);
  readonly hoveredId = signal<string | null>(null);
  private readonly hoveredPlace = signal<LearningPlace | null>(null);
  readonly previewAnchor = signal<PreviewAnchor | null>(null);
  private readonly previewBlocked = computed(() => this.dragging() || this.showSearchResults() || this.planner.picking() !== null);
  readonly hoverPreview = computed(() => {
    if (this.previewBlocked() || this.hoveredPlace()) return null;
    const anchor = this.previewAnchor();
    const region = this.map()?.regions.find(region => region.id === this.hoveredId());
    return anchor && region ? { region, ...previewPlacement(anchor) } : null;
  });
  protected readonly placePreview = computed(() => {
    const anchor = this.previewAnchor();
    const place = this.hoveredPlace();
    if (this.previewBlocked() || !anchor || !place) return null;
    const placement = previewPlacement(anchor, { width: 286, height: 260 });
    return placement.width >= 160 && placement.height >= 150
      ? { place, ...placement, photoHeight: Math.min(112, Math.max(42, placement.height - 137)) } : null;
  });
  readonly focusedId = signal<string | null>(null);
  readonly selectedRegion = signal<MapRegion | null>(null);
  readonly zoom = signal(1);
  readonly center = signal({ x: 450, y: 450 });
  private readonly surfaceSize = signal({ width: 900, height: 900 });
  private readonly baseView = computed(() => {
    const { width, height } = this.surfaceSize();
    const aspect = width / height;
    const regions = this.catalog.regions();
    const hasBounds = regions.length > 0 && regions.every(region => region.bounds?.length === 4 && region.bounds.every(Number.isFinite));
    // Letterbox the administrative outlines safely without making the portrait map miniature.
    const side = hasBounds
      ? 120 + 2 * Math.max(...regions.map(({ bounds }) => Math.max(Math.abs(bounds![0] - 450), Math.abs(bounds![2] - 450))))
      : 900;
    const viewWidth = Math.max(900 * aspect, Math.min(side, 900));
    return { width: viewWidth, height: viewWidth / aspect };
  });
  private readonly markerScale = computed(() => this.baseView().height / (this.surfaceSize().height * this.zoom()));
  private readonly roadPositions = computed(() => this.planner.ready()?.route.shape.map(projectCoordinates) ?? []);
  protected readonly routeLine = computed(() => this.roadPositions().map(({ x, y }) => `${x},${y}`).join(' '));
  protected readonly routeMarkers = computed(() => this.discovery()?.mode() === 'directions'
    ? this.planner.mapPoints().map(({ point, index }) => ({ point, index, position: projectCoordinates(point.coordinates) }))
    : []);
  protected readonly devicePin = computed(() => {
    const position = this.location.position();
    return position ? projectCoordinates(position) : null;
  });
  protected readonly deviceStartsRoute = computed(() => {
    const point = this.routeMarkers().find(marker => marker.point.id === DEVICE_ORIGIN)?.point.coordinates;
    const position = this.location.position();
    return !!point && !!position && point[0] === position[0] && point[1] === position[1];
  });
  protected readonly deviceOrigin = DEVICE_ORIGIN;
  protected readonly placeMarkers = computed(() => {
    const discovery = this.discovery();
    if (!discovery) return [];
    const routeIds = new Set(this.routeMarkers().map(marker => marker.point.id));
    const places = discovery.filteredPlaces().filter(place => !routeIds.has(place.id));
    const active = discovery.mode() === 'places' ? discovery.chosenPlace() ?? undefined : undefined;
    return clusterPlaces(places, 44 * this.markerScale(), active);
  });
  private readonly cameraExtent = computed(() => {
    const points = [{ x: 0, y: 0 }, { x: 900, y: 900 }, ...this.roadPositions(), ...this.routeMarkers().map(marker => marker.position)];
    const device = this.devicePin();
    if (device) points.push(device);
    return mapExtent(points);
  });
  protected readonly minimumZoom = computed(() => {
    const span = this.cameraExtent().span;
    return span > 900 || this.roadPositions().length ? 900 / (span * 1.65) : 1;
  });
  readonly regionColors = computed(() => new Map(
    (this.map()?.regions ?? []).map((region, index) => [region.id, `hsl(${((index * 137.508) % 360).toFixed(2)} 53% 76%)`])
  ));
  private readonly searchTerm = computed(() => normalizeRegionText(this.query()));
  private readonly regionIndex = computed(() => this.catalog.regions().map(region => ({
    region, keywords: normalizeRegionText(`${region.type} ${region.name} ${region.id}`),
  })));
  readonly filteredRegions = computed(() => {
    const query = this.searchTerm();
    return this.regionIndex().filter(item => item.keywords.includes(query)).map(item => item.region);
  });
  readonly filteredPlaces = computed(() => {
    const query = this.searchTerm();
    return query ? LEARNING_PLACES.filter(place =>
      normalizeRegionText(`${place.name} ${place.keywords ?? ''}`).includes(query)
    ) : [];
  });
  readonly activeRegion = computed(() => {
    if (this.dragging()) return null;
    const id = this.hoveredId() ?? this.focusedId() ?? this.selectedRegion()?.id;
    return this.map()?.regions.find(region => region.id === id) ?? null;
  });
  readonly viewBox = computed(() => {
    const { width, height } = this.baseView();
    const scale = this.zoom();
    const { x, y } = this.center();
    const w = width / scale, h = height / scale;
    return `${x - w / 2} ${y - h / 2} ${w} ${h}`;
  });
  private selectionTrigger: HTMLElement | SVGElement | null = null;
  private frame?: number;
  private targetZoom?: number;
  private previewCloseTimer?: ReturnType<typeof setTimeout>;
  private suppressClickUntil = 0;
  private pointer?: { id: number; x: number; y: number; centerX: number; centerY: number;
    unitX: number; unitY: number; svg: SVGSVGElement };

  constructor() {
    afterRenderEffect(onCleanup => {
      const svg = this.mapSvg()?.nativeElement;
      if (!svg) return;
      const measure = () => {
        const { width, height } = svg.getBoundingClientRect();
        if (width > 0 && height > 0) this.surfaceSize.set({ width, height });
      };
      measure();
      const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
      observer?.observe(svg);
      onCleanup(() => observer?.disconnect());
    });
    afterRenderEffect(() => {
      if (this.planner.ready()) untracked(() => this.frameRoad());
    });
  }

  ngOnInit(): void {
    void this.loadMap();
    void this.location.observePermission();
  }

  ngOnDestroy(): void {
    this.keepPlacePreview();
    this.stopAnimation();
    this.endDrag();
  }

  async loadMap(): Promise<void> {
    this.hidePreview();
    await this.catalog.load();
    if (this.map()) {
      this.publicContext.replace('map', this.catalog.regions().map(region => ({
        id: region.id, title: `${region.type} ${region.name}`,
        description: 'Tìm tên địa phương này trên bản đồ để xem ranh giới tham khảo.',
      })));
    }
  }

  setQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.openSearch();
  }

  openSearch(): void { this.showSearchResults.set(true); }
  closeSearch(): void { this.showSearchResults.set(false); }

  onSearchKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' || event.isComposing) return;
    const firstResult = this.mapSearch?.nativeElement.closest('.search-control')?.querySelector<HTMLButtonElement>('.search-results button');
    if (firstResult) {
      event.preventDefault();
      firstResult.focus();
    } else {
      this.openSearch();
    }
  }

  @HostListener('document:pointerdown', ['$event'])
  onOutsidePointerDown(event: PointerEvent): void {
    if (!(event.target instanceof Element) || !event.target.closest('.search-control')) {
      this.closeSearch();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.hidePreview();
    if (this.discovery()?.cancelRoutePick()) {
      this.discoveryOpen.set(true);
      return;
    }
    if (this.showSearchResults()) {
      const search = this.mapSearch?.nativeElement;
      if (search?.closest('.search-control')?.contains(document.activeElement)) search.focus({ preventScroll: true });
      this.closeSearch();
      return;
    }
    if (this.discoveryOpen() && document.activeElement?.closest('.map-discovery-panel')) {
      this.discoveryOpen.set(false);
      this.discoveryToggle()?.nativeElement.focus({ preventScroll: true });
    }
  }

  color(region: MapRegion): string { return this.regionColors().get(region.id) ?? '#c8bcde'; }

  onRegionHover(region: MapRegion, event: PointerEvent): void {
    if (event.pointerType === 'touch' || this.pointer || this.dragging() || this.hoveredPlace()) return;
    const anchor = this.previewPoint(event.clientX, event.clientY);
    if (!anchor) return;
    this.hoveredId.set(region.id);
    this.previewAnchor.set(anchor);
  }

  private previewPoint(clientX: number, clientY: number): PreviewAnchor | null {
    const rect = this.mapStage?.nativeElement.getBoundingClientRect();
    if (!rect) return null;
    return { x: clientX - rect.left, y: clientY - rect.top,
      minX: Math.max(8, 8 - rect.left), minY: Math.max(8, 8 - rect.top),
      maxX: Math.min(rect.width - 8, window.innerWidth - rect.left - 8),
      maxY: Math.min(rect.height - 8, window.innerHeight - rect.top - 8) };
  }

  previewPlaceOnPointer(place: LearningPlace, event: PointerEvent): void {
    if (event.pointerType !== 'touch') this.previewPlaceAt(place, event.clientX, event.clientY);
  }

  previewPlaceOnFocus(place: LearningPlace, event: FocusEvent): void {
    const pin = event.currentTarget as SVGElement;
    if (!pin.matches(':focus-visible')) return;
    const { left, top, width, height } = pin.getBoundingClientRect();
    this.previewPlaceAt(place, left + width / 2, top + height / 2);
  }

  private previewPlaceAt(place: LearningPlace, clientX: number, clientY: number): void {
    if (this.pointer || this.previewBlocked() || this.loadState() !== 'ready') return;
    const anchor = this.previewPoint(clientX, clientY);
    if (!anchor) return;
    this.keepPlacePreview();
    this.hoveredId.set(null);
    this.hoveredPlace.set(place);
    this.previewAnchor.set(anchor);
  }

  leaveRegionPreview(): void {
    if (this.hoveredId()) this.hidePreview();
  }

  keepPlacePreview(): void {
    clearTimeout(this.previewCloseTimer);
    this.previewCloseTimer = undefined;
  }

  leavePlacePreview(): void {
    this.keepPlacePreview();
    if (this.hoveredPlace()) this.previewCloseTimer = setTimeout(() => this.hidePreview(), 180);
  }

  @HostListener('window:resize')
  @HostListener('window:scroll')
  hidePreview(): void {
    this.keepPlacePreview();
    this.previewAnchor.set(null);
    this.hoveredId.set(null);
    this.hoveredPlace.set(null);
  }

  async findMyLocation(): Promise<void> {
    this.hidePreview();
    try {
      const coordinates = await this.location.locate();
      if (!this.lifetime.destroyed && this.location.position() === coordinates) this.frameCoordinates([coordinates]);
    } catch {
      // The location service exposes an accessible status for the map controls.
    }
  }

  highlightTransform(region: MapRegion): string {
    return `translate(${region.cx} ${region.cy}) scale(1.065) translate(${-region.cx} ${-region.cy})`;
  }

  selectRegion(region: MapRegion, event: Event): void {
    if (event.type === 'click' && performance.now() < this.suppressClickUntil) return;
    if (this.planner.picking() !== null) {
      if (event.type === 'keydown') this.placePickedPoint(unprojectCoordinates({ x: region.cx, y: region.cy }));
      return;
    }
    this.hidePreview();
    this.closeSearch();
    void this.router.navigate(['/regions', region.id]);
  }

  onRegionKeydown(event: KeyboardEvent, region: MapRegion): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.selectRegion(region, event);
    }
  }

  closeSelection(): void {
    this.selectedRegion.set(null);
    if (this.selectionTrigger?.isConnected) this.selectionTrigger.focus({ preventScroll: true });
    this.selectionTrigger = null;
  }

  showSearchPlace(place: LearningPlace): void {
    const search = this.mapSearch?.nativeElement;
    if (!search) return;
    this.query.set(place.name);
    this.closeSearch();
    this.discoveryOpen.set(true);
    this.discovery()?.selectMarker(place, search);
  }

  selectPin(marker: PlaceMarker, event: Event): void {
    event.stopPropagation();
    if (event.type === 'click' && performance.now() < this.suppressClickUntil) return;
    this.hidePreview();
    const trigger = event.currentTarget as SVGElement;
    this.discoveryOpen.set(true);
    if (marker.places.length === 1) this.discovery()?.selectMarker(marker.places[0], trigger);
    else this.discovery()?.showNearby(marker.places, trigger);
  }

  onPinKeydown(marker: PlaceMarker, event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    this.selectPin(marker, event);
  }

  pinTransform({ x, y }: MapPosition): string {
    return `translate(${x} ${y}) scale(${this.markerScale()})`;
  }

  frameCoordinates(coordinates: readonly MapCoordinates[]): void {
    if (coordinates.length === 0) {
      this.resetView();
      return;
    }
    const points = coordinates.map(projectCoordinates);
    if (points.length === 1) {
      this.animateCamera(2.6, points[0]);
      return;
    }
    this.framePositions(points);
  }

  private framePositions(points: readonly MapPosition[], padding = 1.32): void {
    const { minX, maxX, minY, maxY, span } = mapExtent(points);
    this.animateCamera(900 / Math.max(110, span * padding), { x: (minX + maxX) / 2, y: (minY + maxY) / 2 });
  }

  private frameRoad(): void {
    const points = this.roadPositions();
    if (points.length) this.framePositions([...points, ...this.routeMarkers().map(marker => marker.position)], 1.65);
  }

  viewRouteMap(): void {
    this.discoveryOpen.set(false);
    if (this.planner.picking() === null) this.frameRoad();
    const svg = this.mapSvg()?.nativeElement;
    svg?.focus({ preventScroll: true });
    svg?.scrollIntoView?.({ block: 'nearest', behavior: 'instant' });
  }

  pickMapPoint(event: MouseEvent): void {
    if (this.planner.picking() === null || performance.now() < this.suppressClickUntil) return;
    const svg = event.currentTarget as SVGSVGElement;
    const inverse = svg.getScreenCTM()?.inverse();
    if (!inverse) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(inverse);
    this.placePickedPoint(unprojectCoordinates(point));
  }

  private placePickedPoint(coordinates: MapCoordinates): void {
    this.discoveryOpen.set(true);
    this.discovery()?.placeRoutePoint(coordinates);
  }

  zoomIn(): void { this.animateCamera((this.targetZoom ?? this.zoom()) * 1.5, this.center()); }
  zoomOut(): void { this.animateCamera((this.targetZoom ?? this.zoom()) / 1.5, this.center()); }

  resetView(): void {
    this.animateCamera(1, { x: 450, y: 450 });
  }

  focusRegion(region: MapRegion, event: Event): void {
    this.selectedRegion.set(region);
    this.hoveredId.set(null);
    this.focusedId.set(null);
    this.closeSearch();
    this.query.set(region.name);
    this.selectionTrigger = this.mapSvg()?.nativeElement ?? event.currentTarget as HTMLElement;
    this.mapSvg()?.nativeElement.focus({ preventScroll: true });
    const bounds = region.bounds ?? [region.cx - 75, region.cy - 75, region.cx + 75, region.cy + 75];
    const span = Math.max(bounds[2] - bounds[0], bounds[3] - bounds[1]);
    this.animateCamera(900 / (span * 1.55), {
      x: (bounds[0] + bounds[2]) / 2, y: (bounds[1] + bounds[3]) / 2,
    });
  }

  private constrain(zoom: number, center: { x: number; y: number }) {
    const nextZoom = Math.max(this.minimumZoom(), Math.min(8, zoom));
    const { minX, maxX, minY, maxY } = this.cameraExtent();
    const margin = 900 / nextZoom / 4;
    const xMargin = Math.min(margin, (maxX - minX) / 2);
    const yMargin = Math.min(margin, (maxY - minY) / 2);
    return { zoom: nextZoom, center: {
      x: Math.max(minX + xMargin, Math.min(maxX - xMargin, center.x)),
      y: Math.max(minY + yMargin, Math.min(maxY - yMargin, center.y)),
    } };
  }

  private stopAnimation(): void {
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    this.frame = undefined;
    this.targetZoom = undefined;
  }

  private animateCamera(zoom: number, center: { x: number; y: number }): void {
    this.hidePreview();
    this.stopAnimation();
    const target = this.constrain(zoom, center);
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      this.zoom.set(target.zoom); this.center.set(target.center); return;
    }
    const startCenter = this.center(), startSize = 900 / this.zoom();
    const targetSize = 900 / target.zoom, start = performance.now();
    this.targetZoom = target.zoom;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 280);
      const eased = 1 - (1 - progress) ** 3;
      this.zoom.set(900 / (startSize + (targetSize - startSize) * eased));
      this.center.set({ x: startCenter.x + (target.center.x - startCenter.x) * eased,
        y: startCenter.y + (target.center.y - startCenter.y) * eased });
      if (progress < 1) this.frame = requestAnimationFrame(tick);
      else { this.frame = undefined; this.targetZoom = undefined; }
    };
    this.frame = requestAnimationFrame(tick);
  }

  onMapPointerDown(event: PointerEvent): void {
    this.hidePreview();
    if (event.button !== 0 || this.pointer) return;
    const svg = event.currentTarget as SVGSVGElement;
    const inverse = svg.getScreenCTM()?.inverse();
    if (!inverse) return;
    this.stopAnimation();
    this.suppressClickUntil = 0;
    this.closeSearch();
    this.pointer = { id: event.pointerId, x: event.clientX, y: event.clientY,
      centerX: this.center().x, centerY: this.center().y, unitX: inverse.a, unitY: inverse.d, svg };
  }

  onMapPointerMove(event: PointerEvent): void {
    const pointer = this.pointer;
    if (!pointer || event.pointerId !== pointer.id) return;
    const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
    if (!this.dragging() && Math.hypot(dx, dy) < 5) return;
    if (!this.dragging()) {
      this.dragging.set(true);
      pointer.svg.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    this.hoveredId.set(null);
    this.center.set(this.constrain(this.zoom(), {
      x: pointer.centerX - dx * pointer.unitX, y: pointer.centerY - dy * pointer.unitY,
    }).center);
  }

  @HostListener('document:pointerup', ['$event'])
  @HostListener('document:pointercancel', ['$event'])
  onMapPointerUp(event: PointerEvent): void {
    if (event.pointerId !== this.pointer?.id) return;
    this.endDrag();
  }

  private endDrag(): void {
    if (this.dragging()) this.suppressClickUntil = performance.now() + 500;
    const pointer = this.pointer;
    this.pointer = undefined;
    this.dragging.set(false);
    if (pointer?.svg.hasPointerCapture(pointer.id)) pointer.svg.releasePointerCapture(pointer.id);
  }

  onMapWheel(event: WheelEvent): void {
    event.preventDefault();
    if (this.pointer) return;
    const svg = event.currentTarget as SVGSVGElement;
    const inverse = svg.getScreenCTM()?.inverse();
    if (!inverse) return;
    const anchor = new DOMPoint(event.clientX, event.clientY).matrixTransform(inverse);
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? svg.clientHeight : 1);
    const zoom = Math.max(this.minimumZoom(), Math.min(8, (this.targetZoom ?? this.zoom()) * Math.exp(-Math.max(-500, Math.min(500, delta)) * .002)));
    const ratio = this.zoom() / zoom;
    this.animateCamera(zoom, {
      x: anchor.x - (anchor.x - this.center().x) * ratio,
      y: anchor.y - (anchor.y - this.center().y) * ratio,
    });
  }

  onMapKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented) return;
    if (event.key === 'Enter' && this.planner.picking() !== null) {
      event.preventDefault();
      this.placePickedPoint(unprojectCoordinates(this.center()));
      return;
    }
    const step = 900 / this.zoom() * .12;
    const offsets: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step],
    };
    const offset = offsets[event.key];
    if (offset) { event.preventDefault(); this.animateCamera(this.zoom(), { x: this.center().x + offset[0], y: this.center().y + offset[1] }); }
    else if (event.key === '+' || event.key === '=') { event.preventDefault(); this.zoomIn(); }
    else if (event.key === '-') { event.preventDefault(); this.zoomOut(); }
    else if (event.key === '0') { event.preventDefault(); this.resetView(); }
  }
}
