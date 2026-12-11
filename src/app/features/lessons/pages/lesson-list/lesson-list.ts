import { CatalogCard } from '../../../../shared/components/catalog-card/catalog-card';
import { Reveal } from '../../../../shared/directives/reveal';
import {
  afterRenderEffect,
  Component,
  ElementRef,
  ChangeDetectionStrategy,
  computed,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { LessonCategory } from '../../models/lesson';
import { LESSONS } from '../../data/lesson-catalog';
import { RegionDiscovery, normalizeRegionText } from '../../../../shared/data-access/region-discovery';
import { RegionFilter } from '../../../../shared/components/region-filter/region-filter';
import { ExplorerScene } from '../../components/explorer-scene/explorer-scene';
import { REGION_SCENERY, type PageScenery } from '../../../../shared/data-access/page-scenery';
import { DepthHover } from '../../../../shared/directives/depth-hover';
import { PLACE_PHOTOS } from '../../../map/data/place-photos';
import { buildTrailPath, getTrailPosition } from './lesson-trail-path';

type CategoryFilter = 'All lessons' | LessonCategory;

@Component({
  selector: 'app-lesson-list',
  imports: [CatalogCard, RouterLink, RegionFilter, Reveal, ExplorerScene, DepthHover],
  templateUrl: './lesson-list.html',
  styleUrls: ['./lesson-list.scss', './lesson-field-trip.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LessonList {
  protected readonly aboutScenery = REGION_SCENERY['26170'];
  protected readonly bannerScenery = REGION_SCENERY['26122'];
  protected readonly trailPhotos: Readonly<Partial<Record<string, PageScenery>>> = {
    'cu-lao-pho': this.daiGiacScenery(),
    'da-buu-long': REGION_SCENERY['26041'],
    'rung-dong-nai': REGION_SCENERY['26122'],
  };
  protected readonly trailArt: Readonly<Partial<Record<string, string>>> = {
    'tho-cam-ta-lai': 'textile',
    'ca-cao-dinh-quan': 'cacao',
    'nghe-thu-cong': 'pottery',
  };
  protected readonly trailLessons = computed(() => LESSONS.filter(lesson => this.matchesRegion(lesson)));
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  protected readonly trailPath = signal('');
  protected readonly trailRow = (index: number) => Math.floor(index / 3) + 1;
  protected readonly trailPosition = getTrailPosition;
  private readonly trailMap = viewChild<ElementRef<HTMLElement>>('trailMap');
  private readonly trailMarkers = viewChildren<ElementRef<HTMLElement>>('trailMarker');

  constructor() {
    afterRenderEffect({
      read: onCleanup => {
        const map = this.trailMap()?.nativeElement;
        const markers = this.trailMarkers().map(marker => marker.nativeElement);
        if (!map || markers.length < 2) {
          this.trailPath.set('');
          return;
        }
        const viewport = map.ownerDocument.defaultView;
        const measure = () => {
          const bounds = map.getBoundingClientRect();
          if (!bounds.width) return;
          const pins = markers.map(marker => {
            const pin = marker.getBoundingClientRect();
            return { x: pin.left - bounds.left + pin.width / 2, y: pin.top - bounds.top + pin.height / 2 };
          });
          const narrow = viewport?.matchMedia?.('(max-width: 760px)').matches === true;
          this.trailPath.set(buildTrailPath(pins, bounds.width, narrow));
        };
        measure();
        viewport?.addEventListener('resize', measure);
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
        observer?.observe(map);
        for (const marker of markers) {
          const stop = marker.closest('.field-stop');
          if (stop) observer?.observe(stop);
        }
        onCleanup(() => {
          observer?.disconnect();
          viewport?.removeEventListener('resize', measure);
        });
      },
    });
  }

  private daiGiacScenery(): PageScenery | undefined {
    const photo = PLACE_PHOTOS['dai-giac'];
    return photo ? { ...photo, id: 'dai-giac', imageUrl: photo.src, label: photo.alt } : undefined;
  }

  private matchesRegion(lesson: (typeof LESSONS)[number]): boolean {
    return this.regionFilter.matches(lesson, `${lesson.title} ${lesson.subtitle} ${lesson.sections.map(section => section.bodyVi ?? section.body).join(' ')}`);
  }

  protected resetFiltersAndFocus(): void {
    this.resetFilters();
    this.searchInput()?.nativeElement.focus({ preventScroll: true });
  }

  readonly curriculumCount = LESSONS.filter(lesson => lesson.source).length;
  readonly sampleCount = LESSONS.length - this.curriculumCount;
  readonly regionFilter = new RegionDiscovery();
  readonly isCatalog = inject(ActivatedRoute).snapshot.data['catalog'] === true;
  readonly categoryLabels: Record<CategoryFilter, string> = { 'All lessons': 'Tất cả', History: 'Lịch sử', Geography: 'Địa lý' };
  resetFilters(): void { this.activeCategory.set('All lessons'); this.searchTerm.set(''); this.regionFilter.set(''); }
  readonly categories: CategoryFilter[] = ['All lessons', 'History', 'Geography'];
  readonly activeCategory = signal<CategoryFilter>('All lessons');
  readonly searchTerm = signal('');
  readonly hasFilters = computed(() => this.activeCategory() !== 'All lessons' || !!this.searchTerm().trim() || !!this.regionFilter.value());
  readonly lessons = computed(() => {
    const category = this.activeCategory();
    const query = normalizeRegionText(this.searchTerm());
    return LESSONS.filter(
      (lesson) =>
        (category === 'All lessons' || lesson.category === category) &&
        this.matchesRegion(lesson) &&
        (!query ||
          normalizeRegionText(`${lesson.title} ${lesson.subtitle} ${lesson.category} ${this.categoryLabels[lesson.category]}`)
            .includes(query)),
    );
  });

  setSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

}
