import { ChangeDetectionStrategy, Component, OnInit, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RegionDiscovery, normalizeRegionText } from '../../data-access/region-discovery';

@Component({
  selector: 'app-region-filter',
  imports: [RouterLink],
  template: `
    <div class="region-filter">
      <label>⌖ Tìm theo vùng đất
        <input type="search" list="region-options" placeholder="Tên phường, xã…"
          [value]="filter().label()" (input)="select($event)" />
        <datalist id="region-options">
          @for (region of filter().catalog.regions(); track region.id) {
            <option [value]="region.type + ' ' + region.name"></option>
          }
        </datalist>
      </label>
      @if (filter().value()) {
        <button type="button" (click)="filter().set('')">Xóa bộ lọc ×</button>
        @if (filter().region(); as region) {
          <a [routerLink]="['/regions', region.id]">← Về {{ region.name }}</a>
        }
      }
    </div>
    @if (filter().catalog.state() === 'error') {
      <p class="filter-note" role="status">Chưa tải được gợi ý địa phương. Em vẫn có thể nhập tên vùng đất.
        <button type="button" (click)="filter().catalog.load()">Thử lại</button>
      </p>
    }
  `,
  styles: `
    :host { display: block; margin: 1.5rem 0; }
    :host(.compact) { min-width: 0; margin: 0; }
    :host(.compact) .region-filter { padding: 0; border: 0; border-radius: 0; background: transparent; }
    .region-filter { display: flex; align-items: end; flex-wrap: wrap; gap: .8rem; padding: 1rem 1.25rem; border: 1px solid var(--ui-line); border-radius: 22px; background: var(--ui-surface); }
    label { display: grid; gap: .4rem; font-weight: 800; flex: 1 1 240px; }
    input { min-height: 48px; width: 100%; border: 1px solid #819889; border-radius: 12px; padding: .6rem .85rem; background: white; color: #294e42; }
    button, a { min-height: 44px; display: inline-flex; align-items: center; border: 0; border-radius: 12px; padding: .6rem .9rem; background: var(--ui-sage); color: #294e42; font-weight: 800; }
    .filter-note { font-size: .85rem; margin-top: .5rem; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.compact]': 'compact()' },
})
export class RegionFilter implements OnInit {
  readonly filter = input.required<RegionDiscovery>();
  readonly compact = input(false);
  ngOnInit(): void { void this.filter().catalog.load(); }
  select(event: Event): void {
    const value = (event.target as HTMLInputElement).value.trim();
    const normalized = normalizeRegionText(value);
    const region = this.filter().catalog.regions().find(region =>
      normalizeRegionText(`${region.type} ${region.name}`) === normalized || normalizeRegionText(region.name) === normalized);
    this.filter().set(region?.id ?? value);
  }
}
