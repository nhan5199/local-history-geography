import { CatalogHeader, matchesCatalogTitle } from '../../../../shared/components/catalog-header/catalog-header';
import { Reveal } from '../../../../shared/directives/reveal';
import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { RegionCatalog } from '../../data-access/region-catalog';
import { RegionArt, regionIntroduction } from '../../components/region-art/region-art';
import { CatalogCard } from '../../../../shared/components/catalog-card/catalog-card';
import { GOOGLE_MAPS_EMBED_KEY } from '../../config/maps.config';
import { regionScenery } from '../../../../shared/data-access/page-scenery';
import { REGION_VIEWPOINTS } from '../../data/region-viewpoints';

@Component({
  selector: 'app-region-page',
  imports: [CatalogHeader, Reveal, RouterLink, RegionArt, CatalogCard],
  templateUrl: './region-page.html',
  styleUrl: './region-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegionPage {
  readonly query = signal('');
  readonly catalog = inject(RegionCatalog);
  private readonly route = inject(ActivatedRoute);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  readonly interactive = this.route.snapshot.data['interactive'] === true;
  readonly region = computed(() => this.catalog.regions().find(region => region.id === this.params().get('regionId')));
  readonly banner = computed(() => regionScenery(this.region()?.id ?? ''));
  readonly filteredActivities = computed(() => this.activities.filter(activity =>
    matchesCatalogTitle(`${activity.title} ${activity.label}`, this.query())));
  readonly description = computed(() => this.region() ? regionIntroduction(this.region()!) : '');
  readonly viewpoint = computed(() => REGION_VIEWPOINTS[this.region()?.id ?? '']);
  readonly mapsUrl = computed(() => {
    const point = this.viewpoint();
    return point ? `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${encodeURIComponent(point.join(','))}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${this.region()?.type} ${this.region()?.name}, Đồng Nai, Việt Nam`)}`;
  });
  readonly embedUrl = computed(() => {
    const point = this.viewpoint();
    if (!GOOGLE_MAPS_EMBED_KEY || !point) return null;
    return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.google.com/maps/embed/v1/streetview?key=${encodeURIComponent(GOOGLE_MAPS_EMBED_KEY)}&location=${encodeURIComponent(point.join(','))}&language=vi`);
  });
  readonly activities = [
    { title: 'Thử tài kiến thức', path: '/questions', image: 'tests', label: 'Làm bài kiểm tra', color: 'peach' },
    { title: 'Học mà chơi', path: '/games', image: 'games', label: 'Chọn trò chơi', color: 'lavender' },
    { title: 'Mở trang bài học', path: '/lessons', image: 'books', label: 'Tìm bài học', color: 'mint' },
    { title: 'Bước vào vùng đất', path: 'explore', image: 'panorama', label: 'Khám phá tương tác', color: 'sky' },
  ];
  private readonly catalogHeader = viewChild(CatalogHeader);
  private readonly regionHeading = viewChild<ElementRef<HTMLHeadingElement>>('regionHeading');
  constructor() {
    void this.catalog.load();
    afterRenderEffect(() => {
      if (!this.region()) return;
      if (this.interactive) this.regionHeading()?.nativeElement.focus({ preventScroll: true });
      else this.catalogHeader()?.focusTitle();
    });
  }
}
