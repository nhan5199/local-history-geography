import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, inject, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MapDirections } from '../map-directions/map-directions';
import { PlacePhoto } from '../place-photo/place-photo';
import { LEARNING_PLACES, PLACE_TOPICS, googleMapsPlaceUrl, type LearningPlace, type PlaceTopic } from '../../data/learning-places';
import { MapLocation } from '../../data-access/map-location';
import { formatDistance } from '../../data-access/road-directions';
import { PINNED_POINT, RoutePlanner } from '../../data-access/route-planner';
import type { MapCoordinates } from '../../models/map-position';

type DiscoveryMode = 'places' | 'directions';
type PlaceFilter = 'all' | 'saved' | PlaceTopic;
type MapTrigger = HTMLElement | SVGElement;
const savedPlacesKey = 'dong-nai:saved-map-places';
const placeIds = new Set(LEARNING_PLACES.map(place => place.id));

function readSavedPlaces(): Set<string> {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(savedPlacesKey) ?? '[]');
    return Array.isArray(stored)
      ? new Set(stored.filter((id): id is string => typeof id === 'string' && placeIds.has(id))) : new Set();
  } catch {
    return new Set();
  }
}

@Component({
  selector: 'app-map-discovery',
  imports: [RouterLink, MapDirections, PlacePhoto],
  templateUrl: './map-discovery.html',
  styleUrl: './map-discovery.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapDiscovery {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly planner = inject(RoutePlanner);
  private readonly location = inject(MapLocation);
  private placeTrigger?: MapTrigger;
  private clusterTrigger?: MapTrigger;

  readonly frame = output<readonly MapCoordinates[]>();
  readonly viewMap = output<void>();
  readonly hoverPlace = output<{ place: LearningPlace; pointer: PointerEvent }>();
  readonly leavePlace = output<void>();
  readonly topics = PLACE_TOPICS;
  readonly filters = ['nature', 'history', 'culture', 'recreation'] as const;
  readonly mode = signal<DiscoveryMode>('places');
  protected readonly filter = signal<PlaceFilter>('all');
  readonly chosenPlace = signal<LearningPlace | null>(null);
  protected readonly placeDistance = computed(() => {
    const place = this.chosenPlace();
    const meters = place ? this.location.distanceTo(place.coordinates) : null;
    return meters === null ? null : formatDistance(meters);
  });
  protected readonly nearby = signal<readonly LearningPlace[] | null>(null);
  protected readonly savedPlaces = signal(readSavedPlaces());
  protected readonly temporarySave = signal(false);

  readonly filteredPlaces = computed(() => {
    if (this.mode() === 'directions') return LEARNING_PLACES;
    const filter = this.filter();
    if (filter === 'all') return LEARNING_PLACES;
    if (filter === 'saved') return LEARNING_PLACES.filter(place => this.savedPlaces().has(place.id));
    return LEARNING_PLACES.filter(place => place.topic === filter);
  });
  protected readonly listedPlaces = computed(() => {
    const nearby = this.nearby();
    const places = this.filteredPlaces();
    return nearby ? places.filter(place => nearby.includes(place)) : places;
  });
  protected readonly googleMapsUrl = googleMapsPlaceUrl;

  protected setMode(mode: DiscoveryMode): void {
    if (mode === this.mode()) return;
    this.planner.clearRequest();
    this.nearby.set(null);
    this.mode.set(mode);
    const place = mode === 'places' ? this.chosenPlace() : null;
    this.frame.emit(place ? [place.coordinates] : []);
  }

  protected setFilter(filter: PlaceFilter): void {
    if (filter === this.filter() && !this.nearby()) return;
    this.filter.set(filter);
    this.nearby.set(null);
    this.chosenPlace.set(null);
    this.frame.emit([]);
  }

  showPlace(place: LearningPlace, trigger: MapTrigger): void {
    if (this.mode() === 'directions') {
      this.planner.clearRequest();
      this.mode.set('places');
    }
    if (!this.filteredPlaces().includes(place)) this.filter.set('all');
    if (this.nearby() && !this.nearby()?.includes(place)) this.nearby.set(null);
    this.chosenPlace.set(place);
    this.placeTrigger = trigger;
    this.frame.emit([place.coordinates]);
    this.focusAfterRender('#place-title');
  }

  protected closePlace(): void {
    const trigger = this.placeTrigger?.isConnected
      ? this.placeTrigger : this.host.querySelector<HTMLButtonElement>('.place-row.current, .tool-tabs button');
    this.chosenPlace.set(null);
    this.placeTrigger = undefined;
    trigger?.focus();
  }

  protected toggleSaved(place: LearningPlace): void {
    this.savedPlaces.update(saved => {
      const next = new Set(saved);
      if (next.has(place.id)) next.delete(place.id);
      else next.add(place.id);
      try {
        localStorage.setItem(savedPlacesKey, JSON.stringify([...next]));
      } catch {
        this.temporarySave.set(true);
      }
      return next;
    });
  }

  showNearby(places: readonly LearningPlace[], trigger: MapTrigger): void {
    if (this.mode() === 'places') this.chosenPlace.set(null);
    this.nearby.set(places);
    this.clusterTrigger = trigger;
    this.frame.emit(places.map(place => place.coordinates));
    this.focusAfterRender('#nearby-title');
  }

  protected closeNearby(): void {
    this.nearby.set(null);
    const trigger = this.clusterTrigger;
    this.clusterTrigger = undefined;
    if (trigger?.isConnected) trigger.focus();
    else this.focusAfterRender('.tool-tabs button[aria-pressed="true"]');
  }

  protected openDirections(place: LearningPlace): void {
    this.mode.set('directions');
    this.nearby.set(null);
    this.planner.planTo(place);
    this.frame.emit([place.coordinates]);
    this.focusAfterRender('#route-point-1');
  }

  selectMarker(place: LearningPlace, trigger: MapTrigger): void {
    if (this.mode() === 'places') {
      this.showPlace(place, trigger);
      return;
    }
    const picked = this.planner.picking();
    this.planner.addFromMap(place);
    if (this.nearby()) {
      this.nearby.set(null);
      this.focusAfterRender(`#route-point-${picked ?? this.planner.points().length - 1}`);
    } else if (picked !== null) {
      this.focusAfterRender(`#route-point-${picked}`);
    }
  }

  placeRoutePoint(coordinates: MapCoordinates): void {
    const index = this.planner.picking();
    if (index === null) return;
    this.planner.setPoint(index, { id: PINNED_POINT, name: 'Điểm đã ghim', coordinates });
    this.focusAfterRender(`#route-point-${index}`);
  }

  cancelRoutePick(): boolean {
    const index = this.planner.picking();
    if (index === null) return false;
    this.planner.pick(index);
    this.focusAfterRender(`#route-point-${index}`);
    return true;
  }

  private focusAfterRender(selector: string): void {
    afterNextRender(() => {
      const element = this.host.querySelector<HTMLElement>(selector);
      element?.focus({ preventScroll: true });
      element?.scrollIntoView?.({ block: 'nearest', behavior: 'instant' });
    }, { injector: this.injector });
  }
}
