import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import type { LearningPlace } from '../../data/learning-places';
import { PLACE_PHOTOS } from '../../data/place-photos';

@Component({
  selector: 'app-place-photo',
  templateUrl: './place-photo.html',
  styleUrl: './place-photo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlacePhoto {
  readonly place = input.required<LearningPlace>();
  readonly showCredit = input(false);
  private readonly failedSrc = signal<string | null>(null);
  protected readonly photo = computed(() => {
    const entry = PLACE_PHOTOS[this.place().id];
    return entry?.src === this.failedSrc() ? undefined : entry;
  });
  protected hideFailedPhoto(event: Event): void {
    this.failedSrc.set((event.target as HTMLImageElement).getAttribute('src'));
  }
}
