import { TestBed } from '@angular/core/testing';
import { ExplorerScene } from './explorer-scene';

describe('ExplorerScene', () => {
  beforeEach(async () => {
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    await TestBed.configureTestingModule({ imports: [ExplorerScene] }).compileComponents();
  });

  afterEach(() => { TestBed.resetTestingModule(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('renders an inert decorative landscape without discovery buttons or prompts', async () => {
    const fixture = TestBed.createComponent(ExplorerScene);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('.explorer')?.getAttribute('aria-hidden')).toBe('true');
    expect(page.querySelectorAll('app-explorer-world')).toHaveLength(1);
    expect(page.querySelectorAll('button, a, [tabindex], .discovery-note')).toHaveLength(0);
  });

  it('batches document pointer depth updates, pauses the scene, and cleans up a pending frame', async () => {
    const fixture = TestBed.createComponent(ExplorerScene);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    vi.spyOn(host.querySelector('.explorer')!, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 1000, height: 1000 } as DOMRect);
    vi.stubGlobal('innerWidth', 1440);
    let frame!: FrameRequestCallback;
    let frameId = 70;
    const request = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => { frame = callback; return ++frameId; });
    const cancel = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
    const move = () => document.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', clientX: 900, clientY: 500 }));
    move(); move();
    expect(request).toHaveBeenCalledOnce();
    frame(0);
    expect(host.style.getPropertyValue('--look-x')).toBe('0.8');
    fixture.componentInstance.toggleMotion();
    fixture.detectChanges();
    expect(host.querySelector('app-explorer-world')?.classList.contains('paused')).toBe(true);
    expect(host.style.getPropertyValue('--look-x')).toBe('0');
    const pausedRequests = request.mock.calls.length;
    move();
    expect(request).toHaveBeenCalledTimes(pausedRequests);
    fixture.componentInstance.toggleMotion();
    move();
    const pendingSceneFrame = frameId;
    fixture.destroy();
    expect(cancel).toHaveBeenCalledWith(pendingSceneFrame);
    const count = request.mock.calls.length;
    move();
    expect(request).toHaveBeenCalledTimes(count);
  });

  it('uses its section scroll depth and ignores touch pointer movement', async () => {
    const fixture = TestBed.createComponent(ExplorerScene);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    vi.spyOn(host.querySelector('.explorer')!, 'getBoundingClientRect').mockReturnValue({ left: 0, top: -800, width: 1000, height: 800 } as DOMRect);
    vi.stubGlobal('innerWidth', 1440);
    vi.stubGlobal('scrollY', 800);
    let frame!: FrameRequestCallback;
    const request = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => { frame = callback; return 12; });
    document.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'touch', clientX: 900, clientY: 500 }));
    expect(request).not.toHaveBeenCalled();
    window.dispatchEvent(new Event('scroll'));
    frame(0);
    expect(host.style.getPropertyValue('--scroll-depth')).toBe('0.5');
    expect(host.style.getPropertyValue('--look-x')).toBe('0');
  });

  it('falls back to an illustration for a failed photo and retries a new region image', async () => {
    const fixture = TestBed.createComponent(ExplorerScene);
    fixture.componentRef.setInput('scenery', { id: 'tri-an', imageUrl: '/scenery/tri-an.jpg', label: 'Trị An' });
    await fixture.whenStable();
    const image = fixture.nativeElement.querySelector('.scenery-image') as HTMLImageElement;
    expect(image.getAttribute('src')).toBe('/scenery/tri-an.jpg');
    image.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(image.getAttribute('src')).toContain('data:image/svg+xml');
    fixture.componentRef.setInput('scenery', { id: 'cat-tien', imageUrl: '/scenery/cat-tien.jpg', label: 'Cát Tiên' });
    await fixture.whenStable();
    expect(image.getAttribute('src')).toBe('/scenery/cat-tien.jpg');
  });

  it('pauses outside its section and disconnects the visibility observer on teardown', async () => {
    let observeVisibility!: IntersectionObserverCallback;
    const disconnect = vi.fn();
    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback: IntersectionObserverCallback) { observeVisibility = callback; }
      observe = vi.fn();
      disconnect = disconnect;
    });
    const fixture = TestBed.createComponent(ExplorerScene);
    await fixture.whenStable();
    observeVisibility([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver);
    await fixture.whenStable();
    expect(fixture.componentInstance.paused()).toBe(true);
    observeVisibility([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    await fixture.whenStable();
    expect(fixture.componentInstance.paused()).toBe(false);
    fixture.destroy();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('disables movement for reduced motion and hidden tabs', async () => {
    const fixture = TestBed.createComponent(ExplorerScene);
    await fixture.whenStable();
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    await fixture.whenStable();
    expect(fixture.componentInstance.paused()).toBe(true);
    expect(fixture.nativeElement.querySelector('app-explorer-world').classList.contains('paused')).toBe(true);
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    await fixture.whenStable();
    expect(fixture.componentInstance.paused()).toBe(false);

    fixture.destroy();
    vi.mocked(window.matchMedia).mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() } as unknown as MediaQueryList);
    const reduced = TestBed.createComponent(ExplorerScene);
    await reduced.whenStable();
    reduced.componentInstance.toggleMotion();
    expect(reduced.componentInstance.paused()).toBe(true);
    expect(reduced.componentInstance.motionPaused()).toBe(false);
    expect(reduced.nativeElement.querySelector('app-explorer-world').classList.contains('paused')).toBe(true);
  });
});
