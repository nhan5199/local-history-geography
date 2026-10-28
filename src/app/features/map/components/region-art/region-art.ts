import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { areaThumbnail, AREA_PROFILES } from '../area-preview/area-preview';
import type { MapRegion } from '../../models/map-region';
import { illustratedScenery, regionScenery } from '../../../../shared/data-access/page-scenery';

@Component({
  selector: 'app-region-art',
  template: `
    <figure>
      <div class="landscape">
        <img class="landscape-image" [src]="imageUrl()" [alt]="isPhoto() ? scenery().label : 'Tranh thiên nhiên minh họa cho ' + region().name" (error)="useIllustration()" />
        <span class="boundary"><img [src]="thumbnail()" [alt]="'Sơ đồ ranh giới ' + region().type.toLowerCase() + ' ' + region().name" /><span>Ranh giới tham khảo · Bắc ↑</span></span>
      </div>
      <figcaption>
        @if (isPhoto()) {
          <a [href]="scenery().sourceUrl" target="_blank" rel="noopener noreferrer">{{ scenery().label }} · {{ scenery().author }} ↗</a>
          · <a [href]="scenery().licenseUrl" target="_blank" rel="noopener noreferrer">{{ scenery().license }} ↗</a>
          <small>Ảnh được thu nhỏ và cắt khung khi hiển thị. Liên kết mở trong tab mới.</small>
        } @else {
          Thiên nhiên minh họa · {{ region().name }}<small>Tranh trang trí, không phải ảnh chụp địa phương.</small>
        }
      </figcaption>
    </figure>
  `,
  styles: `
    :host { display: block; }
    figure { position: relative; margin: 0; padding: 1rem; overflow: hidden; border-radius: 24px; background: radial-gradient(#9ab99b66 1px, transparent 1px) 0 0 / 18px 18px, #edf3dd; }
    .landscape { position: relative; overflow: hidden; border-radius: 16px; }
    .landscape-image { display: block; width: 100%; height: clamp(240px, 34vh, 380px); object-fit: cover; }
    .boundary { position: absolute; right: .7rem; bottom: .7rem; display: grid; justify-items: center; width: 125px; padding: .5rem; border: 1px solid #fff; border-radius: 16px; background: #fffffff0; font-size: .6rem; }
    .boundary img { width: 90px; height: 85px; object-fit: contain; }
    figcaption { text-align: center; margin-top: .75rem; font-size: .8rem; color: #426552; }
    figcaption a { display: inline-flex; align-items: center; min-height: 44px; color: inherit; text-underline-offset: 3px; }
    figcaption small { display: block; font-size: .7rem; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegionArt {
  readonly region = input.required<MapRegion>();
  readonly thumbnail = computed(() => areaThumbnail(this.region(), '#b5d39b'));
  readonly scenery = computed(() => regionScenery(this.region().id));
  private readonly failedImage = signal('');
  readonly isPhoto = computed(() => !!this.scenery().sourceUrl && this.scenery().imageUrl !== this.failedImage());
  readonly imageUrl = computed(() => this.scenery().imageUrl === this.failedImage() ? illustratedScenery(`region-${this.region().id}`).imageUrl : this.scenery().imageUrl);
  useIllustration(): void { this.failedImage.set(this.scenery().imageUrl); }
}

export function regionIntroduction(region: MapRegion): string {
  return AREA_PROFILES[region.id]?.description ?? `${region.type} ${region.name} thuộc thành phố Đồng Nai. Cùng quan sát hình dáng vùng đất trên bản đồ và tìm những hoạt động học tập về địa phương này nhé!`;
}
