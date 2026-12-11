import {
  afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, effect,
  ElementRef, HostListener, inject, Injector, input, output, signal, viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink, type Params } from '@angular/router';

export interface CollectionCard {
  id: string;
  title: string;
  artwork: string;
  caption: string;
  meta?: string;
  details?: string;
  route?: string[];
  query?: Params;
  disabled?: boolean;
  picked?: boolean;
}

/** Shared, mobile-only catalog presentation. Data and opening actions belong to the route. */
@Component({
  selector: 'app-collection-coverflow',
  imports: [RouterLink, NgTemplateOutlet],
  templateUrl: './collection-coverflow.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollectionCoverflow {
  readonly collectionId = input.required<string>();
  readonly label = input.required<string>();
  readonly items = input.required<readonly CollectionCard[]>();
  readonly chosen = output<string>();
  protected readonly selectedSlide = signal(0);
  protected readonly carouselReady = signal(false);
  private readonly carouselIds = computed(() => this.items().map(item => item.id), {
    equal: (before, after) => before.length === after.length && before.every((id, index) => id === after[index]),
  });
  protected readonly carouselSlots = computed(() => {
    const entries = this.items();
    return (entries.length > 1 ? [-1, 0, 1] : [0]).flatMap(copy =>
      entries.map((item, index) => ({ item, index, copy, key: copy + ':' + item.id })));
  });
  protected readonly carouselPreviews = computed(() => {
    const items = this.items();
    if (items.length < 2) return [];
    const index = this.selectedSlide();
    return [
      { side: 'previous', item: items[this.logicalIndex(index - 1, items.length)] },
      { side: 'next', item: items[this.logicalIndex(index + 1, items.length)] },
    ];
  });
  private settleTimer: ReturnType<typeof setTimeout> | undefined;
  private motionTime = 0;
  private motionLeft = 0;
  private lean = 0;
  private readonly postcards = viewChild<ElementRef<HTMLElement>>('postcards');
  private readonly injector = inject(Injector);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.settleTimer));
    effect(() => {
      // Each new query starts on the first matching postcard in the canonical cycle.
      const count = this.carouselIds().length;
      afterNextRender(() => {
        const track = this.postcards()?.nativeElement;
        clearTimeout(this.settleTimer);
        this.selectedSlide.set(0);
        if (track) this.recenter(track, count > 1 ? count : 0);
        this.carouselReady.set(true);
      }, { injector: this.injector });
    });
  }

  @HostListener('window:resize')
  protected resizeCarousel(): void {
    const track = this.postcards()?.nativeElement;
    const count = this.items().length;
    if (track && track.clientWidth > 0 && count > 0) {
      clearTimeout(this.settleTimer);
      this.recenter(track, (count > 1 ? count : 0) + this.selectedSlide());
    }
  }

  protected syncSlides(): void {
    const track = this.postcards()?.nativeElement;
    const count = this.items().length;
    if (!track || count <= 1) return;
    const geometry = this.slideGeometry(track);
    if (!geometry) return;
    const left = track.scrollLeft;
    const time = performance.now();
    const elapsed = time - this.motionTime;
    const reducedMotion = this.scrollStyle(track) === 'instant';
    if (!reducedMotion && this.motionTime && Math.abs(left - this.motionLeft) > 2) {
      track.classList.add('carousel-gliding');
    }
    if (reducedMotion) this.lean = 0;
    else if (this.motionTime && elapsed > 0 && elapsed < 95) {
      const speed = (left - this.motionLeft) / Math.max(8, elapsed);
      const target = Math.max(-11, Math.min(11, -speed * 5.6));
      this.lean = this.lean * .22 + target * .78;
    } else this.lean = 0;
    this.motionTime = time;
    this.motionLeft = left;
    track.style.setProperty('--glide-lean', this.lean.toFixed(2) + 'deg');
    // Leave mobile rotation room inside the clip without reducing the resting card.
    track.style.setProperty('--glide-inset', (Math.abs(this.lean) * .018).toFixed(3));
    const current = Math.round((left - geometry.first) / geometry.step);
    this.selectedSlide.set(this.logicalIndex(current, count));
    clearTimeout(this.settleTimer);
    this.settleTimer = setTimeout(() => {
      const current = Math.round((track.scrollLeft - geometry.first) / geometry.step);
      if (current < count || current >= count * 2) {
        // Identical neighbours on both copies let the native scroll snap cross its seam invisibly.
        this.recenter(track, count + this.logicalIndex(current, count));
      } else this.resetLean(track);
    }, 145);
  }

  protected moveSlide(direction: -1 | 1): void {
    const track = this.postcards()?.nativeElement;
    const count = this.items().length;
    if (!track || count <= 1) return;
    const geometry = this.slideGeometry(track);
    if (!geometry) return;
    let current = Math.round((track.scrollLeft - geometry.first) / geometry.step);
    if (current + direction < 0 || current + direction >= count * 3) {
      current = count + this.logicalIndex(current, count);
      this.recenter(track, current);
    }
    this.scrollToSlide(track, current + direction, this.scrollStyle(track));
  }

  protected jumpSlide(index: number): void {
    const track = this.postcards()?.nativeElement;
    const count = this.items().length;
    if (!track || count <= 1) return;
    const geometry = this.slideGeometry(track);
    if (!geometry) return;
    const here = Math.round((track.scrollLeft - geometry.first) / geometry.step);
    const nearest = [index, count + index, 2 * count + index]
      .reduce((best, next) => Math.abs(here - next) < Math.abs(here - best) ? next : best);
    this.scrollToSlide(track, nearest, this.scrollStyle(track));
  }

  protected handleSlideKeys(event: Event): void {
    const key = (event as KeyboardEvent).key;
    const track = this.postcards()?.nativeElement;
    if (!track || event.target !== track || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return;
    event.preventDefault();
    if (key === 'ArrowLeft' || key === 'ArrowRight') this.moveSlide(key === 'ArrowLeft' ? -1 : 1);
    else this.jumpSlide(key === 'Home' ? 0 : this.items().length - 1);
  }

  private slideGeometry(track: HTMLElement): { first: number; step: number } | null {
    const first = track.querySelector<HTMLElement>('.postcard-slot');
    const second = first?.nextElementSibling;
    if (!first || !second) return null;
    const firstBox = first.getBoundingClientRect();
    const step = second.getBoundingClientRect().left - firstBox.left;
    if (step <= 0) return null;
    return {
      first: track.scrollLeft + firstBox.left - track.getBoundingClientRect().left + (firstBox.width - track.clientWidth) / 2,
      step,
    };
  }

  private logicalIndex(index: number, count: number): number {
    return ((index % count) + count) % count;
  }

  private scrollToSlide(track: HTMLElement, index: number, behavior: ScrollBehavior): void {
    const geometry = this.slideGeometry(track);
    if (geometry) track.scrollTo({ left: geometry.first + index * geometry.step, behavior });
  }

  private resetLean(track: HTMLElement): void {
    this.motionLeft = track.scrollLeft;
    this.motionTime = 0;
    this.lean = 0;
    track.classList.remove('carousel-gliding');
    track.style.setProperty('--glide-lean', '0deg');
    track.style.setProperty('--glide-inset', '0');
  }

  private recenter(track: HTMLElement, index: number): void {
    const viewportWidth = track.ownerDocument.documentElement.clientWidth;
    if (viewportWidth) track.parentElement?.style.setProperty('--postcard-viewport', viewportWidth + 'px');
    this.scrollToSlide(track, index, 'instant');
    this.resetLean(track);
  }

  private scrollStyle(track: HTMLElement): ScrollBehavior {
    return track.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  }

}
