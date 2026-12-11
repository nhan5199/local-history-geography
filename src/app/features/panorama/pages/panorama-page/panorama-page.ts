import { CatalogHeader, matchesCatalogTitle } from '../../../../shared/components/catalog-header/catalog-header';
import { Component, ElementRef, HostListener, ViewChild, inject, computed, signal, AfterViewInit, OnDestroy, effect, untracked } from '@angular/core';
import { MediaLibraryService, type MediaAsset } from '../../../../core/firebase/media-library.service';
import { RegionDiscovery } from '../../../../shared/data-access/region-discovery';
import { RegionFilter } from '../../../../shared/components/region-filter/region-filter';

interface PanoramaViewer {
  on(event: 'load', callback: () => void): PanoramaViewer;
  on(event: 'error', callback: (message: string) => void): PanoramaViewer;
  destroy(): void;
  resize(): void;
  getYaw(): number;
  getPitch(): number;
  getHfov(): number;
  setYaw(value: number, animated?: number | false): PanoramaViewer;
  setPitch(value: number, animated?: number | false): PanoramaViewer;
  setHfov(value: number, animated?: number | false): PanoramaViewer;
  lookAt(pitch: number, yaw: number, hfov: number, animated?: number | false): PanoramaViewer;
  stopMovement(): void;
  getRenderer?(): {
    render(pitch: number, yaw: number, hfov: number): void;
    getCanvas(): HTMLCanvasElement;
  };
}

type ViewerFactory = (element: HTMLElement, options: Record<string, unknown>) => PanoramaViewer;

@Component({
  selector: 'app-panorama-page',
  imports: [CatalogHeader, RegionFilter],
  templateUrl: './panorama-page.html',
  styleUrl: './panorama-page.scss',
})
export class PanoramaPage implements AfterViewInit, OnDestroy {
  readonly query = signal('');
  readonly regionFilter = new RegionDiscovery();
  private readonly viewReady = signal(false);
  @ViewChild('viewerHost', { static: true }) private viewerHost!: ElementRef<HTMLDivElement>;
  @ViewChild('viewerFrame', { static: true }) private viewerFrame!: ElementRef<HTMLDivElement>;
  @ViewChild('sceneStrip') private sceneStrip?: ElementRef<HTMLElement>;
  private readonly pagerWidth = signal(0);
  private pagerObserver?: ResizeObserver;
  @ViewChild('slideControls') set slideControls(ref: ElementRef<HTMLElement> | undefined) {
    this.pagerObserver?.disconnect();
    this.pagerObserver = undefined;
    if (!ref || typeof ResizeObserver === 'undefined') return;
    this.pagerObserver = new ResizeObserver(entries => {
      this.pagerWidth.set(entries[0]?.contentRect.width ?? 0);
    });
    this.pagerObserver.observe(ref.nativeElement);
  }

  private readonly library = inject(MediaLibraryService);
  private viewer?: PanoramaViewer;
  private generation = 0;
  private destroyed = false;

  readonly assets = signal<MediaAsset[]>([]);
  readonly selected = signal<MediaAsset | null>(null);
  readonly loadState = signal<'loading' | 'ready' | 'empty' | 'error'>('loading');
  readonly errorMessage = signal('');
  readonly fullscreen = signal(false);
  readonly fullscreenAvailable = typeof document !== 'undefined' && document.fullscreenEnabled;
  readonly filteredAssets = computed(() => this.assets().filter(asset => matchesCatalogTitle(asset.title, this.query())));
  readonly activeIndex = computed(() => this.filteredAssets().findIndex(asset => asset.id === this.selected()?.id));
  protected readonly visibleDots = computed(() => {
    const assets = this.filteredAssets();
    const width = this.pagerWidth();
    // Two 44px arrows + two 6px gaps, with a little room for focus outlines.
    const capacity = width > 0 ? Math.max(1, Math.floor((width - 108) / 44)) : 3;
    const count = Math.min(assets.length, capacity);
    const start = Math.min(Math.max(0, this.activeIndex() - Math.floor(count / 2)), assets.length - count);
    return assets.slice(start, start + count).map((asset, i) => ({ asset, index: start + i }));
  });
  protected readonly thumbnails = signal<Readonly<Record<string, string>>>({});
  private scrollFrame = 0;

  ngAfterViewInit(): void {
    this.viewReady.set(true);
  }

  constructor() {
    effect(() => {
      if (!this.viewReady()) return;
      this.regionFilter.value();
      this.regionFilter.catalog.regions();
      untracked(() => void this.loadGallery());
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.pagerObserver?.disconnect();
    this.generation++;
    cancelAnimationFrame(this.scrollFrame);
    this.destroyViewer();
    if (document.fullscreenElement === this.viewerFrame.nativeElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
  }

  async loadGallery(): Promise<void> {
    const generation = ++this.generation;
    this.loadState.set('loading');
    this.errorMessage.set('');
    this.assets.set([]);
    this.selected.set(null);
    this.destroyViewer();
    try {
      const allAssets = await this.library.list('panorama');
      const assets = allAssets.filter(asset => this.regionFilter.matches(asset, `${asset.title} ${asset.description}`));
      if (this.destroyed || generation !== this.generation) return;
      this.assets.set(assets);
      if (assets.length === 0) {
        this.selected.set(null);
        this.loadState.set('empty');
        return;
      }
      await this.selectAsset(assets[0]);
    } catch (error) {
      if (this.destroyed || generation !== this.generation) return;
      this.showError(error, 'Chưa tải được danh sách ảnh 360°. Vui lòng thử lại.');
    }
  }

  async selectAsset(asset: MediaAsset): Promise<void> {
    const generation = ++this.generation;
    this.selected.set(asset);
    this.loadState.set('loading');
    this.errorMessage.set('');
    this.destroyViewer();
    try {
      const url = await this.library.resolveUrl(asset);
      if (this.destroyed || generation !== this.generation) return;
      if (!url) throw new Error('This panorama has no image URL.');

      await import('pannellum');
      if (this.destroyed || generation !== this.generation) return;
      const factory = (window as Window & { pannellum?: { viewer?: ViewerFactory } }).pannellum?.viewer;
      if (!factory) throw new Error('The panorama viewer is unavailable.');

      const viewer = factory(this.viewerHost.nativeElement, {
        type: 'equirectangular',
        panorama: url,
        autoLoad: true,
        showControls: false,
        showFullscreenCtrl: false,
        showZoomCtrl: false,
        draggable: true,
        mouseZoom: true,
        keyboardZoom: false,
        disableKeyboardCtrl: true,
        autoRotate: 0,
        friction: this.reducedMotion() ? 1 : 0.2,
        hfov: 100,
        minHfov: 40,
        maxHfov: 120,
        pitch: 0,
        yaw: 0,
      });
      this.viewer = viewer;
      viewer.on('load', () => {
        if (this.destroyed || generation !== this.generation) return;
        this.loadState.set('ready');
        viewer.resize();
        this.rememberThumbnail(asset.id, viewer);
      });
      viewer.on('error', (message: string) => {
        if (this.destroyed || generation !== this.generation) return;
        this.showError(new Error(message), 'Chưa mở được ảnh 360° này. Vui lòng thử lại.');
      });
    } catch (error) {
      if (this.destroyed || generation !== this.generation) return;
      this.showError(error, 'Chưa mở được ảnh 360° này. Vui lòng thử lại.');
    }
  }

  protected chooseScene(index: number, focusThumb = false): void {
    const asset = this.filteredAssets()[index];
    if (!asset) return;
    if (this.selected()?.id !== asset.id) void this.selectAsset(asset);
    cancelAnimationFrame(this.scrollFrame);
    this.scrollFrame = requestAnimationFrame(() => {
      const strip = this.sceneStrip?.nativeElement;
      const button = strip?.querySelectorAll<HTMLButtonElement>('.scene-choice')[index];
      if (!strip || !button) return;
      if (focusThumb) button.focus({ preventScroll: true });
      const bounds = strip.getBoundingClientRect(), tile = button.getBoundingClientRect();
      const left = tile.left < bounds.left ? tile.left - bounds.left
        : tile.right > bounds.right ? tile.right - bounds.right : 0;
      if (left) strip.scrollBy?.({ left, behavior: this.reducedMotion() ? 'instant' : 'smooth' });
    });
  }

  protected stepScene(delta: number): void {
    const length = this.filteredAssets().length;
    if (length < 2) return;
    const current = this.activeIndex();
    this.chooseScene(current < 0 ? (delta > 0 ? 0 : length - 1) : (current + delta + length) % length);
  }

  protected onStripKeydown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const strip = this.sceneStrip?.nativeElement;
    const tile = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>('.scene-choice');
    const choices = strip?.querySelectorAll<HTMLButtonElement>('.scene-choice');
    if (!tile || !choices?.length || !strip?.contains(tile)) return;
    const i = Array.from(choices).indexOf(tile), total = choices.length;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? total - 1
      : (i + (event.key === 'ArrowRight' ? 1 : -1) + total) % total;
    event.preventDefault();
    this.chooseScene(next, true);
  }

  /** Derive a small preview only after the panorama opens. No second file fetch or bulk Storage read. */
  private rememberThumbnail(id: string, viewer: PanoramaViewer): void {
    if (Object.hasOwn(this.thumbnails(), id)) return;
    try {
      const renderer = viewer.getRenderer?.();
      if (!renderer) return;
      const source = renderer.getCanvas();
      if (!source?.width || !source.height) return;
      const canvas = document.createElement('canvas');
      canvas.width = 288;
      canvas.height = 126;
      const context = canvas.getContext('2d');
      if (!context) return;
      const radians = Math.PI / 180;
      renderer.render(viewer.getPitch() * radians, viewer.getYaw() * radians, viewer.getHfov() * radians);
      const ratio = Math.min(source.width / canvas.width, source.height / canvas.height);
      const width = canvas.width * ratio, height = canvas.height * ratio;
      context.drawImage(source, (source.width - width) / 2, (source.height - height) / 2, width, height,
        0, 0, canvas.width, canvas.height);
      const thumbnail = canvas.toDataURL('image/jpeg', 0.76);
      if (thumbnail.startsWith('data:image/jpeg;')) this.thumbnails.update(images => ({ ...images, [id]: thumbnail }));
    } catch {
      // Some graphics engines can render a view but cannot export its pixels.
    }
  }

  retry(): void {
    const asset = this.selected();
    if (asset) void this.selectAsset(asset);
    else void this.loadGallery();
  }

  zoomIn(): void { this.zoomTo(this.viewer ? this.viewer.getHfov() * 0.8 : 100); }
  zoomOut(): void { this.zoomTo(this.viewer ? this.viewer.getHfov() / 0.8 : 100); }

  resetView(): void {
    if (!this.viewer || this.loadState() !== 'ready') return;
    this.viewer.stopMovement();
    this.viewer.lookAt(0, 0, 100, this.motionDuration());
  }

  async toggleFullscreen(): Promise<void> {
    this.errorMessage.set('');
    if (!this.fullscreenAvailable) return;
    try {
      if (document.fullscreenElement === this.viewerFrame.nativeElement) await document.exitFullscreen();
      else await this.viewerFrame.nativeElement.requestFullscreen();
    } catch {
      this.errorMessage.set('Trình duyệt chưa hỗ trợ chế độ toàn màn hình.');
    }
  }

  @HostListener('document:fullscreenchange')
  onFullscreenChange(): void {
    this.fullscreen.set(document.fullscreenElement === this.viewerFrame.nativeElement);
    requestAnimationFrame(() => this.viewer?.resize());
  }

  onKeydown(event: KeyboardEvent): void {
    const viewer = this.viewer;
    if (!viewer || this.loadState() !== 'ready' || event.altKey || event.ctrlKey || event.metaKey) return;
    const duration = this.motionDuration();
    switch (event.key) {
      case 'ArrowLeft': viewer.stopMovement(); viewer.setYaw(viewer.getYaw() - 12, duration); break;
      case 'ArrowRight': viewer.stopMovement(); viewer.setYaw(viewer.getYaw() + 12, duration); break;
      case 'ArrowUp': viewer.stopMovement(); viewer.setPitch(viewer.getPitch() + 10, duration); break;
      case 'ArrowDown': viewer.stopMovement(); viewer.setPitch(viewer.getPitch() - 10, duration); break;
      case '+': case '=': this.zoomIn(); break;
      case '-': case '_': this.zoomOut(); break;
      case '0': this.resetView(); break;
      default: return;
    }
    event.preventDefault();
  }

  private zoomTo(hfov: number): void {
    if (!this.viewer || this.loadState() !== 'ready') return;
    this.viewer.stopMovement();
    this.viewer.setHfov(Math.max(40, Math.min(120, hfov)), this.motionDuration());
  }

  private reducedMotion(): boolean {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }

  private motionDuration(): number | false {
    return this.reducedMotion() ? false : 220;
  }

  private showError(error: unknown, fallback: string): void {
    console.error(fallback, error);
    this.errorMessage.set(fallback);
    this.loadState.set('error');
    this.destroyViewer();
  }

  private destroyViewer(): void {
    this.viewer?.destroy();
    this.viewer = undefined;
    this.viewerHost?.nativeElement.replaceChildren();
  }
}
