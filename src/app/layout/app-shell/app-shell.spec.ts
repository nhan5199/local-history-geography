import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AppShell } from './app-shell';
import { LessonList } from '../../features/lessons/pages/lesson-list/lesson-list';

@Component({ template: '<h1>Trang học tập</h1>' })
class ContentPage {}

describe('section and route scenery', () => {
  beforeEach(async () => {
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    await TestBed.configureTestingModule({
      imports: [AppShell],
      providers: [provideRouter([
        { path: '', component: LessonList },
        { path: 'lessons', component: ContentPage },
        { path: 'books', component: ContentPage },
        { path: 'regions/:regionId', component: ContentPage },
        { path: 'map', component: ContentPage },
      ])],
    }).compileComponents();
  });

  afterEach(() => { TestBed.resetTestingModule(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('bounds the home landscape, removes the motion control, and changes scenery across catalogs', async () => {
    const fixture = TestBed.createComponent(AppShell);
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const landscape = page.querySelector('.hero app-explorer-scene');
    expect(landscape).not.toBeNull();
    expect(page.querySelector('.adventure-section app-explorer-scene')).toBeNull();
    expect(page.querySelector('.motion-toggle')).toBeNull();
    expect(page.querySelector('.site-header')?.textContent).not.toContain('Dừng chuyển động');
    expect(page.querySelector('.main-nav a[href="/"]')).toBeNull();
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

  it('removes scenery on the full-screen map and changes photos on region navigation', async () => {
    const fixture = TestBed.createComponent(AppShell);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    await TestBed.inject(Router).navigateByUrl('/map?region=test');
    await fixture.whenStable();
    expect(page.querySelector('app-explorer-scene')).toBeNull();
    expect(page.querySelector('.motion-toggle')).toBeNull();
    await TestBed.inject(Router).navigateByUrl('/regions/26170');
    await fixture.whenStable();
    expect(page.querySelector('.scenery-image')?.getAttribute('src')).toBe('/scenery/tri-an.jpg');
    await TestBed.inject(Router).navigateByUrl('/regions/26122');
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
