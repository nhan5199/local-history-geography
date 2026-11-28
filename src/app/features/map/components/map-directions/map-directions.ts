import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, inject, output } from '@angular/core';
import { LEARNING_PLACES } from '../../data/learning-places';
import { DEVICE_ORIGIN, PINNED_POINT, RoutePlanner, pointLetter } from '../../data-access/route-planner';
import { MAX_ROUTE_POINTS, TRAVEL_MODES, formatDistance, formatDuration } from '../../data-access/road-directions';

@Component({
  selector: 'app-map-directions',
  templateUrl: './map-directions.html',
  styleUrl: './map-directions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapDirections {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  protected readonly planner = inject(RoutePlanner);
  protected readonly places = [...LEARNING_PLACES].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  protected readonly modes = ['car', 'bike', 'foot'] as const;
  protected readonly travelModes = TRAVEL_MODES;
  protected readonly maxPoints = MAX_ROUTE_POINTS;
  protected readonly deviceOrigin = DEVICE_ORIGIN;
  protected readonly pinnedPoint = PINNED_POINT;
  protected readonly pointLetter = pointLetter;
  protected readonly formatDistance = formatDistance;
  protected readonly formatDuration = formatDuration;

  readonly viewMap = output<void>();
  readonly resetView = output<void>();

  protected optionChanged(index: number, value: string): void {
    if (value === PINNED_POINT) return;
    const point = value === DEVICE_ORIGIN ? DEVICE_ORIGIN : this.places.find(place => place.id === value) ?? null;
    this.planner.setPoint(index, point);
  }

  protected pickPoint(index: number): void {
    this.planner.pick(index);
    if (this.planner.picking() !== null) this.viewMap.emit();
  }

  protected addStop(): void {
    const index = this.planner.points().length;
    this.planner.addStop();
    this.focusPoint(index);
  }

  protected removeStop(index: number): void {
    this.planner.removeStop(index);
    this.focusPoint(Math.min(index, this.planner.points().length - 1));
  }

  protected reset(): void {
    this.planner.reset();
    this.resetView.emit();
    this.focusPoint(1);
  }

  private focusPoint(index: number): void {
    afterNextRender(() => this.host.querySelector<HTMLSelectElement>(`#route-point-${index}`)?.focus(),
      { injector: this.injector });
  }
}
