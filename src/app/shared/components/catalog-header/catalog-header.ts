import { ChangeDetectionStrategy, Component, ElementRef, HostListener, input, model, signal, viewChild } from '@angular/core';
import type { PageScenery } from '../../data-access/page-scenery';

export function matchesCatalogTitle(title: string, query: string): boolean {
  const key = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd');
  const needle = key(query.trim()).split(/\s+/);
  return needle.every(word => key(title).includes(word));
}

@Component({
  selector: 'app-catalog-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (showArtwork()) {
      <figure class="banner" [class.illustration]="theme() !== 'photo'" [attr.data-theme]="theme()">
        <img [src]="artwork()" alt="" [style.object-position]="position()" />
        @if (scenery(); as photo) {
          @if (photo.sourceUrl && photo.licenseUrl) {
            <figcaption><a [href]="photo.sourceUrl" target="_blank" rel="noopener noreferrer">{{ photo.label }} · {{ photo.author }}</a>
               · <a [href]="photo.licenseUrl" target="_blank" rel="noopener noreferrer">{{ photo.license }}</a></figcaption>
          }
        }
      </figure>
    }
    <div class="toolbar" #toolbar>
      <h1 [id]="pageId() + '-title'" tabindex="-1" #heading>{{ title() }}</h1>
      <button type="button" class="toggle" #toggle [attr.aria-expanded]="open()" [attr.aria-controls]="pageId() + '-search'"
        [attr.aria-label]="'Tìm kiếm: ' + title()" (click)="toggleSearch()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/></svg>
        @if (query().trim() || filtered()) { <span class="marker" aria-hidden="true"></span> }
      </button>
      <div class="popup" [hidden]="!open()" [id]="pageId() + '-search'" [style.--search-room]="room() + 'px'" aria-label="Tìm kiếm và bộ lọc" role="group">
        <label [attr.for]="pageId() + '-query'">Tìm theo tên</label>
        <div class="query-row">
          <input #search type="search" [id]="pageId() + '-query'" placeholder="Nhập tên…" [value]="query()" (input)="query.set(search.value)" />
          @if (query()) { <button type="button" (click)="clearSearch()">Xóa</button> }
        </div>
        <ng-content />
      </div>
    </div>
  `,
  styleUrl: './catalog-header.scss',
})
export class CatalogHeader {
  readonly title = input.required<string>();
  readonly pageId = input.required<string>();
  readonly artwork = input.required<string>();
  readonly showArtwork = input(true);
  readonly theme = input('photo');
  readonly position = input('center');
  readonly scenery = input<PageScenery | null>(null);
  readonly filtered = input(false);
  readonly query = model('');
  protected readonly open = signal(false);
  protected readonly room = signal(300);
  private readonly heading = viewChild.required<ElementRef<HTMLHeadingElement>>('heading');
  focusTitle(): void { this.heading().nativeElement.focus({ preventScroll: true }); }
  private readonly toolbar = viewChild.required<ElementRef<HTMLElement>>('toolbar');
  private readonly toggle = viewChild.required<ElementRef<HTMLButtonElement>>('toggle');
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');

  protected toggleSearch(): void {
    if (this.open()) { this.close(true); return; }
    this.measure();
    this.open.set(true);
    requestAnimationFrame(() => { if (this.open()) this.search().nativeElement.focus({ preventScroll: true }); });
  }
  protected clearSearch(): void { this.query.set(''); this.search().nativeElement.focus({ preventScroll: true }); }
  @HostListener('document:keydown.escape', ['$event'])
  protected escape(event: Event): void {
    if (!this.open()) return;
    event.preventDefault();
    this.close(true);
  }
  @HostListener('document:focusin', ['$event'])
  protected onFocusIn(event: FocusEvent): void {
    if (this.open() && !event.composedPath().includes(this.toolbar().nativeElement)) {
      this.close(false);
    }
  }
  @HostListener('document:click', ['$event'])
  protected outside(event: MouseEvent): void {
    if (!this.open() || event.composedPath().some(node => node === this.toggle().nativeElement || (node instanceof HTMLElement && node.classList.contains('popup') && this.toolbar().nativeElement.contains(node)))) return;
    // Keep the focus of a button/link deliberately clicked outside the popup.
    this.close(this.toolbar().nativeElement.contains(document.activeElement) || document.activeElement === document.body);
  }
  @HostListener('window:resize')
  @HostListener('window:scroll')
  protected measure(): void {
    const bottom = this.toolbar().nativeElement.getBoundingClientRect().bottom;
    this.room.set(Math.max(128, (window.visualViewport?.height ?? window.innerHeight) - bottom - 16));
  }
  private close(restore: boolean): void {
    this.open.set(false);
    if (restore) this.toggle().nativeElement.focus({ preventScroll: true });
  }
}
