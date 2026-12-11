import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MediaLibraryService, type MediaAsset } from '../../../../core/firebase/media-library.service';
import { PanoramaPage } from './panorama-page';

vi.mock('pannellum', () => ({}));

const demo: MediaAsset = {
  id: 'demo-panorama', kind: 'panorama', title: 'Ảnh mẫu 360°', description: 'Ảnh mẫu', url: '/demo/alma.jpg',
};

function setupViewer() {
  const callbacks = new Map<string, (...args: unknown[]) => void>();
  const viewer = {
    on: vi.fn((event: string, callback: (...args: unknown[]) => void) => {
      callbacks.set(event, callback);
      return viewer;
    }),
    destroy: vi.fn(), resize: vi.fn(), stopMovement: vi.fn(),
    getYaw: vi.fn(() => 0), getPitch: vi.fn(() => 0), getHfov: vi.fn(() => 100),
    setYaw: vi.fn(), setPitch: vi.fn(), setHfov: vi.fn(), lookAt: vi.fn(),
  };
  const factory = vi.fn((_element: HTMLElement, _options: Record<string, unknown>) => viewer);
  Object.defineProperty(window, 'pannellum', { configurable: true, value: { viewer: factory } });
  return { viewer, factory, callbacks };
}

describe('PanoramaPage', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));
  afterEach(() => {
    Reflect.deleteProperty(window, 'pannellum');
    Reflect.deleteProperty(document, 'fullscreenEnabled');
  });

  it('opens the equirectangular image and supports controls and retry', async () => {
    const { viewer, factory, callbacks } = setupViewer();
    const library = { list: vi.fn(async () => [demo]), resolveUrl: vi.fn(async () => '/demo/alma.jpg') };
    await TestBed.configureTestingModule({
      imports: [PanoramaPage],
      providers: [{ provide: MediaLibraryService, useValue: library }],
    }).compileComponents();
    const fixture = TestBed.createComponent(PanoramaPage);
    fixture.detectChanges();
    await vi.waitFor(() => expect(factory).toHaveBeenCalledTimes(1));
    expect(factory.mock.calls[0][1]).toMatchObject({ type: 'equirectangular', panorama: '/demo/alma.jpg', draggable: true });

    callbacks.get('load')?.();
    fixture.detectChanges();
    expect(fixture.componentInstance.loadState()).toBe('ready');
    const host = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.viewer-host')!;
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(viewer.setYaw).toHaveBeenCalledWith(12, expect.anything());
    fixture.componentInstance.zoomIn();
    expect(viewer.setHfov).toHaveBeenCalledWith(80, expect.anything());
    fixture.componentInstance.resetView();
    expect(viewer.lookAt).toHaveBeenCalledWith(0, 0, 100, expect.anything());

    callbacks.get('error')?.('image error');
    fixture.detectChanges();
    expect(fixture.componentInstance.loadState()).toBe('error');
    expect(viewer.destroy).toHaveBeenCalledTimes(1);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Thử lại');
    fixture.componentInstance.retry();
    await vi.waitFor(() => expect(factory).toHaveBeenCalledTimes(2));
    fixture.destroy();
  });

  it('ignores a late image URL after navigation away', async () => {
    const { factory } = setupViewer();
    let resolveUrl!: (url: string) => void;
    const library = {
      list: vi.fn(async () => [demo]),
      resolveUrl: vi.fn(() => new Promise<string>(resolve => { resolveUrl = resolve; })),
    };
    await TestBed.configureTestingModule({
      imports: [PanoramaPage],
      providers: [{ provide: MediaLibraryService, useValue: library }],
    }).compileComponents();
    const fixture = TestBed.createComponent(PanoramaPage);
    fixture.detectChanges();
    await vi.waitFor(() => expect(library.resolveUrl).toHaveBeenCalledTimes(1));
    fixture.destroy();
    resolveUrl('/demo/alma.jpg');
    await Promise.resolve();
    await Promise.resolve();
    expect(factory).not.toHaveBeenCalled();
  });

  it('starts on the first scene and opens only the requested scene from dots, arrows and the keyboard rail', async () => {
    const { factory, callbacks } = setupViewer();
    const second: MediaAsset = { ...demo, id: 'second', title: 'Ảnh thứ hai' };
    const third: MediaAsset = { ...demo, id: 'third', title: 'Ảnh thứ ba' };
    const library = {
      list: vi.fn(async () => [demo, second, third]),
      resolveUrl: vi.fn(async (_asset: MediaAsset) => '/demo/alma.jpg'),
    };
    await TestBed.configureTestingModule({
      imports: [PanoramaPage],
      providers: [{ provide: MediaLibraryService, useValue: library }],
    }).compileComponents();
    const fixture = TestBed.createComponent(PanoramaPage);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const opened = () => library.resolveUrl.mock.calls.map(([asset]) => asset.id);
    await vi.waitFor(() => expect(factory).toHaveBeenCalledTimes(1));
    callbacks.get('load')?.();
    fixture.detectChanges();
    expect(opened()).toEqual(['demo-panorama']);
    expect(root.querySelector('.hero-caption h2')?.textContent).toBe(demo.title);
    expect(root.querySelector('.scene-count')?.textContent?.trim()).toBe('1 / 3');
    expect(root.querySelectorAll('.scene-dot').length).toBe(3);
    expect(root.querySelector('app-catalog-header figure')).toBeNull();

    root.querySelectorAll<HTMLButtonElement>('.scene-dot')[1].click();
    await vi.waitFor(() => expect(factory).toHaveBeenCalledTimes(2));
    callbacks.get('load')?.();
    fixture.detectChanges();
    expect(opened()).toEqual(['demo-panorama', 'second']);
    expect(root.querySelector('.scene-count')?.textContent?.trim()).toBe('2 / 3');
    expect(root.querySelector('.scene-dot[aria-current="true"]')?.getAttribute('aria-label')).toContain(second.title);
    root.querySelector<HTMLButtonElement>('.scene-step[aria-label="Địa điểm tiếp theo"]')!.click();
    await vi.waitFor(() => expect(factory).toHaveBeenCalledTimes(3));
    fixture.detectChanges();
    expect(opened()).toEqual(['demo-panorama', 'second', 'third']);
    expect(root.querySelector('.scene-count')?.textContent?.trim()).toBe('3 / 3');

    root.querySelectorAll<HTMLButtonElement>('.scene-choice')[2]
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await vi.waitFor(() => expect(factory).toHaveBeenCalledTimes(4));
    fixture.detectChanges();
    expect(opened()).toEqual(['demo-panorama', 'second', 'third', 'demo-panorama']);
    expect(root.querySelector('.scene-count')?.textContent?.trim()).toBe('1 / 3');
    fixture.componentInstance.query.set('thu hai');
    fixture.detectChanges();
    expect(root.querySelectorAll('.scene-choice').length).toBe(1);
    expect(root.querySelector('.scene-choice')?.textContent).toContain(second.title);
    expect(root.querySelector('.scene-dots')).toBeNull();
    expect(library.resolveUrl).toHaveBeenCalledTimes(4);
    fixture.destroy();
  });

  it('reports a rejected fullscreen request and clears the notice on retry', async () => {
    const { factory, callbacks } = setupViewer();
    Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: true });
    const library = { list: vi.fn(async () => [demo]), resolveUrl: vi.fn(async () => '/demo/alma.jpg') };
    await TestBed.configureTestingModule({
      imports: [PanoramaPage],
      providers: [{ provide: MediaLibraryService, useValue: library }],
    }).compileComponents();
    const fixture = TestBed.createComponent(PanoramaPage);
    fixture.detectChanges();
    await vi.waitFor(() => expect(factory).toHaveBeenCalledTimes(1));
    callbacks.get('load')?.();
    fixture.detectChanges();

    const frame = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.viewer-frame')!;
    frame.requestFullscreen = vi.fn().mockRejectedValue(new Error('denied'));
    await fixture.componentInstance.toggleFullscreen();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.viewer-notice')?.textContent)
      .toContain('Trình duyệt chưa hỗ trợ');
    expect(fixture.componentInstance.loadState()).toBe('ready');

    frame.requestFullscreen = vi.fn().mockResolvedValue(undefined);
    await fixture.componentInstance.toggleFullscreen();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.viewer-notice')).toBeNull();
    fixture.destroy();
  });

  it('keeps the active dot inside the size-limited navigation window at the 24-scene catalog cap', async () => {
    const { factory } = setupViewer();
    const catalog = Array.from({ length: 24 }, (_, index) => ({
      ...demo, id: 'scene-' + (index + 1), title: 'Địa điểm ' + (index + 1),
    }));
    let resize: ResizeObserverCallback | undefined;
    class PagerResizeObserver {
      constructor(callback: ResizeObserverCallback) { resize = callback; }
      observe(): void {}
      disconnect(): void {}
      unobserve(): void {}
    }
    vi.stubGlobal('ResizeObserver', PagerResizeObserver);
    try {
      const library = { list: vi.fn(async () => catalog), resolveUrl: vi.fn(async () => '/demo/alma.jpg') };
      await TestBed.configureTestingModule({
        imports: [PanoramaPage],
        providers: [{ provide: MediaLibraryService, useValue: library }],
      }).compileComponents();
      const fixture = TestBed.createComponent(PanoramaPage);
      try {
        fixture.detectChanges();
        await vi.waitFor(() => expect(factory).toHaveBeenCalledTimes(1));
        fixture.detectChanges();
        const root = fixture.nativeElement as HTMLElement;
        const dots = () => root.querySelectorAll('.scene-dot');
        const count = () => root.querySelector('.scene-count')?.textContent?.trim();
        const active = () => root.querySelector('.scene-dot[aria-current="true"]')?.getAttribute('aria-label');
        const width = (value: number): void => {
          resize!([{ contentRect: { width: value } } as ResizeObserverEntry], new PagerResizeObserver(resize!));
          fixture.detectChanges();
        };
        width(288);
        expect(dots().length).toBe(4);
        expect(count()).toBe('1 / 24');
        expect(active()).toContain('Địa điểm 1:');
        root.querySelector<HTMLButtonElement>('.scene-step[aria-label="Địa điểm trước"]')!.click();
        fixture.detectChanges();
        expect(count()).toBe('24 / 24');
        expect(active()).toContain('Địa điểm 24:');
        expect(dots()[0].getAttribute('aria-label')).toContain('Địa điểm 21:');
        width(358);
        expect(dots().length).toBe(5);
        expect(active()).toContain('Địa điểm 24:');
        width(1200);
        expect(dots().length).toBe(24);
        expect(active()).toContain('Địa điểm 24:');
      } finally {
        fixture.destroy();
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
