import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { RegionCatalog } from '../../data-access/region-catalog';
import { RegionPage } from './region-page';

describe('locality signposts', () => {
  const makeRegion = (id: string, name: string, type: 'Phường' | 'Xã') => ({
    id, name, type, path: 'M10 10h25v25h-25z', cx: 22, cy: 22,
  });
  const catalog = {
    regions: signal([makeRegion('26170', 'Trị An', 'Phường'), makeRegion('26122', 'Nam Cát Tiên', 'Xã')]),
    state: signal('ready'),
    load: async () => {},
  };
  const urls = (page: HTMLElement) => Array.from(
    page.querySelectorAll('a.region-sign'), link => link.getAttribute('href'),
  );

  beforeEach(async () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
    await TestBed.configureTestingModule({
      providers: [
        { provide: RegionCatalog, useValue: catalog },
        provideRouter([
          { path: 'regions/:regionId/explore', component: RegionPage, data: { interactive: true } },
          { path: 'regions/:regionId', component: RegionPage },
        ]),
      ],
    }).compileComponents();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('keeps the credited photo, story and all four current locality actions', async () => {
    const harness = await RouterTestingHarness.create('/regions/26170');
    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent).toBe('Phường Trị An');
    expect(page.querySelector('.banner img')?.getAttribute('src')).toBe('/scenery/tri-an.jpg');
    expect(page.querySelector('.banner figcaption')?.textContent).toContain('MinhVN123');
    expect(page.querySelector('details.region-story')).not.toBeNull();
    expect(urls(page)).toEqual([
      '/questions?region=26170', '/games?region=26170', '/lessons?region=26170', '/regions/26170/explore',
    ]);
    expect(page.querySelector('app-collection-coverflow')).toBeNull();
  });

  it('uses the current locality and preserves accent-insensitive activity filtering', async () => {
    const harness = await RouterTestingHarness.create();
    const instance = await harness.navigateByUrl('/regions/26122', RegionPage);
    const page = harness.routeNativeElement!;
    expect(urls(page)).toHaveLength(4);
    instance.query.set('tro choi');
    harness.detectChanges();
    expect(urls(page)).toEqual(['/games?region=26122']);
    instance.query.set('not present');
    harness.detectChanges();
    expect(urls(page)).toHaveLength(0);
    expect(page.querySelector('[role="status"]')?.textContent).toContain('Không tìm thấy hoạt động');
  });

  it('keeps the panorama action on the existing interactive locality page', async () => {
    const harness = await RouterTestingHarness.create('/regions/26170/explore');
    const page = harness.routeNativeElement!;
    expect(page.querySelector('a[href="/panorama?region=26170"]')).not.toBeNull();
    expect(page.querySelector('.explore-link')?.getAttribute('href')).toContain('https://www.google.com/maps/');
    expect(urls(page)).toHaveLength(0);
  });
});
