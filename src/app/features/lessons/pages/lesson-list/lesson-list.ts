import { CatalogCard } from '../../../../shared/components/catalog-card/catalog-card';
import { Reveal } from '../../../../shared/directives/reveal';
import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { LessonCategory } from '../../models/lesson';
import { LESSONS } from '../../data/lesson-catalog';
import { RegionDiscovery, normalizeRegionText } from '../../../../shared/data-access/region-discovery';
import { RegionFilter } from '../../../../shared/components/region-filter/region-filter';
import { ExplorerScene } from '../../components/explorer-scene/explorer-scene';
import { DepthHover } from '../../../../shared/directives/depth-hover';

type CategoryFilter = 'All lessons' | LessonCategory;

@Component({
  selector: 'app-lesson-list',
  imports: [CatalogCard, RouterLink, RegionFilter, Reveal, ExplorerScene, DepthHover],
  templateUrl: './lesson-list.html',
  styleUrl: './lesson-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LessonList {
  readonly curriculumCount = LESSONS.filter(lesson => lesson.source).length;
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
        this.regionFilter.matches(lesson, `${lesson.title} ${lesson.subtitle} ${lesson.sections.map(section => section.bodyVi ?? section.body).join(' ')}`) &&
        (!query ||
          normalizeRegionText(`${lesson.title} ${lesson.subtitle} ${lesson.category} ${this.categoryLabels[lesson.category]}`)
            .includes(query)),
    );
  });

  setSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

}
