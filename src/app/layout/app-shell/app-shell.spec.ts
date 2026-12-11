import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { AppShell } from './app-shell';

@Component({ template: '<h1>Trang học tập</h1>' })
class ContentPage {}

describe('section and route scenery', () => {
  beforeEach(async () => {
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        viewBox: '0 0 900 900', sourceUrl: 'https://example.com/regions', updatedAt: '2026-04-30', boundaryDate: '2026-03-13',
        regions: [{ id: '26041', name: 'Trấn Biên', type: 'Phường', cx: 150, cy: 150, path: 'M100 100h100v100h-100z' }],
      }),
    }));
    await TestBed.configureTestingModule({
      imports: [AppShell],
      providers: [provideRouter([
        { path: 'lessons', component: ContentPage },
        { path: 'books', component: ContentPage },
        { path: 'regions/:regionId', component: ContentPage },
        { path: 'teacher', component: ContentPage },
        { path: 'panorama', component: ContentPage },
        ...routes,
      ])],
    }).compileComponents();
  });

  afterEach(() => { TestBed.resetTestingModule(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('offers a top button after scrolling, restores top navigation focus and hides again at the top', async () => {
    vi.stubGlobal('scrollY', 0);
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const fixture = TestBed.createComponent(AppShell);
    await TestBed.inject(Router).navigateByUrl('/lessons');
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('.scroll-top')).toBeNull();
    vi.stubGlobal('scrollY', 650); window.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    const button = page.querySelector<HTMLButtonElement>('.scroll-top')!;
    expect(button.getAttribute('aria-label')).toBe('Lên đầu trang');
    button.click();
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
    expect(document.activeElement).toBe(page.querySelector('.brand'));
    vi.stubGlobal('scrollY', 0); window.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    expect(page.querySelector('.scroll-top')).toBeNull();
    fixture.destroy();
    vi.stubGlobal('scrollY', 650); window.dispatchEvent(new Event('scroll'));
    expect(fixture.componentInstance.scrolledDown()).toBe(false);
  });

  it('uses immediate scrolling for reduced motion and avoids covering immersive viewer controls', async () => {
    vi.stubGlobal('scrollY', 650);
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const fixture = TestBed.createComponent(AppShell);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/lessons'); await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    page.querySelector<HTMLButtonElement>('.scroll-top')!.click();
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
    await router.navigateByUrl('/panorama'); await fixture.whenStable();
    expect(page.querySelector('.scroll-top')).toBeNull();
  });

  it('keeps the introduction landscape bounded and changes scenery across catalogs', async () => {
    const fixture = TestBed.createComponent(AppShell);
    await TestBed.inject(Router).navigateByUrl('/about');
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const landscape = page.querySelector('.hero app-explorer-scene');
    expect(landscape).not.toBeNull();
    expect(page.querySelector('.adventure-section app-explorer-scene')).toBeNull();
    expect(page.querySelector('.motion-toggle')).toBeNull();
    expect(page.querySelector('.site-header')?.textContent).not.toContain('Dừng chuyển động');
    expect(page.querySelector('.main-nav a[href="/"]')?.hasAttribute('aria-current')).toBe(false);
    expect(page.querySelector('.brand')?.getAttribute('href')).toBe('/');
    await TestBed.inject(Router).navigateByUrl('/lessons');
    await fixture.whenStable();
    expect(page.querySelectorAll('app-explorer-scene')).toHaveLength(1);
    expect(page.querySelector('app-explorer-scene')).not.toBe(landscape);
    expect(page.querySelector('app-explorer-world')).toBeNull();
    expect(page.querySelector('.picture-scene')?.classList.contains('paused')).toBe(false);
    expect(page.querySelector('main h1')?.textContent).toBe('Trang học tập');
    expect(page.querySelector('.skip-link')?.getAttribute('href')).toBe('/lessons#main-content');
    const lessonImage = page.querySelector('.scenery-image')?.getAttribute('src');
    await TestBed.inject(Router).navigateByUrl('/books');
    await fixture.whenStable();
    expect(page.querySelector('.scenery-image')?.getAttribute('src')).not.toBe(lessonImage);
  });

  it('updates the shared header clearance after resizing and disconnects its observer', async () => {
    let resized!: ResizeObserverCallback;
    const disconnect = vi.fn();
    const observe = vi.fn();
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback: ResizeObserverCallback) { resized = callback; }
      observe = observe;
      disconnect = disconnect;
    });
    const fixture = TestBed.createComponent(AppShell);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const header = host.querySelector<HTMLElement>('.site-header')!;
    vi.spyOn(header, 'getBoundingClientRect').mockReturnValue({ height: 136 } as DOMRect);
    resized([], {} as ResizeObserver);
    expect(host.style.getPropertyValue('--header-clearance')).toBe('136px');
    expect(observe).toHaveBeenCalledWith(header);
    fixture.destroy();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('opens the map on the root and preserves old map links while navigating to other sections', async () => {
    const fixture = TestBed.createComponent(AppShell);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    await fixture.whenStable();
    expect(page.querySelector('app-map-page h1')?.textContent).toBe('Bản đồ Đồng Nai');
    expect(page.querySelector('.site-shell.map-view .site-footer')).toBeNull();
    expect(page.querySelector('.main-nav a[href="/about"]')?.textContent).toContain('Giới thiệu');
    expect(page.querySelector('.main-nav a[aria-current="page"]')?.getAttribute('href')).toBe('/');
    expect(page.querySelector('.main-nav a[href="/panorama"]')?.textContent).toContain('Góc 360°');
    const login = page.querySelector<HTMLAnchorElement>('a.login-link')!;
    expect(login.getAttribute('href')).toBe('/teacher');
    login.click();
    await fixture.whenStable();
    expect(router.url).toBe('/teacher');
    expect(page.querySelector('.site-footer')).toBeNull();
    expect(login.getAttribute('aria-current')).toBe('page');
    await router.navigateByUrl('/map?region=test#main-content');
    await fixture.whenStable();
    expect(router.url).toBe('/?region=test#main-content');
    expect(page.querySelector('app-map-page')).not.toBeNull();
    expect(page.querySelector('.main-nav a[aria-current="page"]')?.getAttribute('href')).toBe('/');
    expect(fetch).toHaveBeenCalledOnce();
    expect(page.querySelector('app-explorer-scene')).toBeNull();
    expect(page.querySelector('.motion-toggle')).toBeNull();
    await router.navigateByUrl('/regions/26170');
    await fixture.whenStable();
    expect(page.querySelector('.scenery-image')?.getAttribute('src')).toBe('/scenery/tri-an.jpg');
    await router.navigateByUrl('/regions/26122');
    await fixture.whenStable();
    expect(page.querySelector('.scenery-image')?.getAttribute('src')).toBe('/scenery/cat-tien.jpg');
  });

  it('provides bounded scroll controls with immediate movement for reduced motion', async () => {
    const fixture = TestBed.createComponent(AppShell);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const nav = page.querySelector<HTMLElement>('.main-nav')!;
    const scrollBy = vi.fn();
    Object.defineProperties(nav, {
      clientWidth: { configurable: true, value: 180 },
      scrollWidth: { configurable: true, value: 600 },
      scrollBy: { configurable: true, value: scrollBy },
    });
    fixture.componentInstance.updateNavigation();
    await fixture.whenStable();
    const [previous, next] = [...page.querySelectorAll<HTMLButtonElement>('.nav-scroll')];
    expect(previous.hidden).toBe(false);
    expect(previous.disabled).toBe(true);
    expect(next.disabled).toBe(false);
    next.click();
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 144, behavior: 'smooth' });

    nav.scrollLeft = 420;
    nav.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    expect(previous.disabled).toBe(false);
    expect(next.disabled).toBe(true);
    vi.mocked(window.matchMedia).mockReturnValue({ matches: true } as MediaQueryList);
    previous.click();
    expect(scrollBy).toHaveBeenLastCalledWith({ left: -144, behavior: 'instant' });

    Object.defineProperty(nav, 'clientWidth', { configurable: true, value: 600 });
    fixture.componentInstance.updateNavigation();
    await fixture.whenStable();
    expect(previous.hidden).toBe(true);
    expect(next.hidden).toBe(true);
  });

  it('opens the mobile menu and returns focus to its toggle on Escape', async () => {
    const fixture = TestBed.createComponent(AppShell);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const toggle = page.querySelector<HTMLButtonElement>('.menu-toggle')!;
    const firstLink = page.querySelector<HTMLAnchorElement>('.main-nav a')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    firstLink.focus();
    firstLink.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
  });

  it('reveals the active destination after navigation without scrolling the page', async () => {
    const fixture = TestBed.createComponent(AppShell);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const nav = page.querySelector<HTMLElement>('.main-nav')!;
    const books = nav.querySelector<HTMLElement>('a[href="/books"]')!;
    Object.defineProperty(nav, 'clientWidth', { configurable: true, value: 180 });
    Object.defineProperty(books, 'offsetLeft', { configurable: true, value: 500 });
    Object.defineProperty(books, 'offsetWidth', { configurable: true, value: 80 });
    await TestBed.inject(Router).navigateByUrl('/books');
    await fixture.whenStable();
    expect(books.getAttribute('aria-current')).toBe('page');
    expect(nav.scrollLeft).toBe(450);
    // A query-string update from a filter must not reset the user's strip position.
    nav.scrollLeft = 350;
    await TestBed.inject(Router).navigateByUrl('/books?region=test');
    await fixture.whenStable();
    expect(nav.scrollLeft).toBe(350);
  });
});
