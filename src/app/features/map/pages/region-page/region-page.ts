import { Reveal } from '../../../../shared/directives/reveal';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { RegionCatalog } from '../../data-access/region-catalog';
import { RegionArt, regionIntroduction } from '../../components/region-art/region-art';
import { CatalogCard } from '../../../../shared/components/catalog-card/catalog-card';
import { GOOGLE_MAPS_EMBED_KEY } from '../../config/maps.config';
import { REGION_VIEWPOINTS } from '../../data/region-viewpoints';

@Component({
  selector: 'app-region-page',
  imports: [Reveal, RouterLink, RegionArt, CatalogCard],
  templateUrl: './region-page.html',
  styleUrl: './region-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegionPage {
  readonly catalog = inject(RegionCatalog);
  private readonly route = inject(ActivatedRoute);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  readonly interactive = this.route.snapshot.data['interactive'] === true;
  readonly region = computed(() => this.catalog.regions().find(region => region.id === this.params().get('regionId')));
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
    { title: 'Thử tài kiến thức', copy: 'Chọn bài kiểm tra của vùng đất.', path: '/questions', image: 'tests', label: 'Làm bài kiểm tra', color: 'peach' },
    { title: 'Học mà chơi', copy: 'Đố vui, ghép cặp và nhiều hơn nữa.', path: '/games', image: 'games', label: 'Chọn trò chơi', color: 'lavender' },
    { title: 'Mở trang bài học', copy: 'Tìm hiểu địa lý và lịch sử địa phương.', path: '/lessons', image: 'books', label: 'Tìm bài học', color: 'mint' },
    { title: 'Bước vào vùng đất', copy: 'Ngắm ảnh 360° và dạo quanh trên bản đồ.', path: 'explore', image: 'panorama', label: 'Khám phá tương tác', color: 'sky' },
  ];
  constructor() { void this.catalog.load(); }
}
