import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { MapLocation } from '../../data-access/map-location';
import { formatDistance } from '../../data-access/road-directions';
import { PLACE_TOPICS, type LearningPlace } from '../../data/learning-places';
import { PlacePhoto } from '../place-photo/place-photo';

@Component({
  selector: 'app-place-preview',
  imports: [PlacePhoto],
  template: `
    <app-place-photo [place]="place()" />
    <div class="preview-copy">
      <small>{{ topic().label }}</small>
      <strong>{{ place().name }}</strong>
      <p>{{ place().description }}</p>
      @if (distance(); as distanceLabel) {
        <span class="place-distance">Cách em {{ distanceLabel }} · đường chim bay</span>
      }
    </div>
  `,
  styleUrl: './place-preview.scss',
  host: { role: 'tooltip', id: 'map-place-preview', '[style.--topic]': 'topic().color' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlacePreview {
  readonly place = input.required<LearningPlace>();
  private readonly location = inject(MapLocation);
  protected readonly topic = computed(() => PLACE_TOPICS[this.place().topic]);
  protected readonly distance = computed(() => {
    const meters = this.location.distanceTo(this.place().coordinates);
    return meters === null ? null : formatDistance(meters);
  });
}
