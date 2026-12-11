import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MapPage } from './map-page';
import { previewPlacement } from '../../components/area-preview/area-preview';

const sampleMap = {
  viewBox: '0 0 900 900',
  sourceUrl: 'https://example.com/map-data',
  updatedAt: '2026-04-30',
  boundaryDate: '2026-03-13',
  regions: [
    { id: '25001', name: 'Biên Hòa', type: 'Phường', path: 'M100 100h100v100h-100z', cx: 150, cy: 150, bounds: [100, 100, 200, 200] },
    { id: '25002', name: 'Đá Bạc', type: 'Xã', path: 'M200 200h100v100h-100z', cx: 250, cy: 250, bounds: [200, 200, 300, 300] },
  ],
};

function pickRoutePlace(fixture: ComponentFixture<MapPage>, index: number, value: string): void {
  const select = (fixture.nativeElement as HTMLElement).querySelector<HTMLSelectElement>(`#route-point-${index}`)!;
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
  fixture.detectChanges();
}

function deckButton(page: HTMLElement, label: string): HTMLButtonElement {
  return [...page.querySelectorAll<HTMLButtonElement>('button')].find(button => button.textContent?.trim() === label)!;
}

function position(latitude: number, longitude: number): GeolocationPosition {
  return { coords: { latitude, longitude } } as GeolocationPosition;
}

function mockPosition(read: Geolocation['getCurrentPosition']): void {
  Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition: read } });
}

function mockPermission(state: PermissionState) {
  const status = Object.assign(new EventTarget(), { state });
  Object.defineProperty(navigator, 'permissions', { configurable: true, value: { query: vi.fn().mockResolvedValue(status) } });
  return status;
}

function placeRow(page: HTMLElement, label: string): HTMLButtonElement {
  return [...page.querySelectorAll<HTMLButtonElement>('.place-row')].find(row => row.querySelector('strong')?.textContent === label)!;
}

function hoverPlace(page: HTMLElement, target: Element, pointerType = 'mouse'): void {
  const stage = page.querySelector<HTMLElement>('.map-stage')!;
  vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 610, 480));
  target.dispatchEvent(new PointerEvent('pointerenter', { pointerType, clientX: 250, clientY: 180 }));
}

async function readyMap() {
  const fixture = TestBed.createComponent(MapPage);
  fixture.detectChanges();
  await vi.waitFor(() => expect(fixture.componentInstance.loadState()).toBe('ready'));
  fixture.detectChanges();
  return fixture;
}

describe('Đồng Nai map', () => {
  const originalShowModal = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal');
  const originalGeolocation = Object.getOwnPropertyDescriptor(navigator, 'geolocation');
  const originalPermissions = Object.getOwnPropertyDescriptor(navigator, 'permissions');
  const savedKey = 'dong-nai:saved-map-places';

  beforeEach(async () => {
    localStorage.removeItem(savedKey);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => sampleMap }));
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
    // jsdom lacks the native modal API; browser focus containment still needs a browser check.
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
      configurable: true,
      value: function (this: HTMLDialogElement) { this.setAttribute('open', ''); },
    });
    await TestBed.configureTestingModule({ imports: [MapPage], providers: [provideRouter([])] }).compileComponents();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    if (originalShowModal) Object.defineProperty(HTMLDialogElement.prototype, 'showModal', originalShowModal);
    else Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
    if (originalGeolocation) Object.defineProperty(navigator, 'geolocation', originalGeolocation);
    else Reflect.deleteProperty(navigator, 'geolocation');
    if (originalPermissions) Object.defineProperty(navigator, 'permissions', originalPermissions);
    else Reflect.deleteProperty(navigator, 'permissions');
  });

  it('removes the upper-left menu and keeps direct search available', async () => {
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('app-map-menu, .menu-toggle')).toBeNull();
    const input = page.querySelector<HTMLInputElement>('input[type="search"]')!;
    input.focus();
    await fixture.whenStable();
    expect(document.activeElement).toBe(input);
    expect(page.querySelectorAll('.region-item')).toHaveLength(2);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(page.querySelector('.search-results')).toBeNull();
  });

  it('shows a cursor preview with an image and description, and dismisses on leave or touch', async () => {
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    const stage = page.querySelector<HTMLElement>('.map-stage')!;
    vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 600, height: 500 } as DOMRect);
    const path = page.querySelector<SVGPathElement>('.region')!;
    path.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse', clientX: 250, clientY: 150 }));
    fixture.detectChanges();
    const preview = page.querySelector<HTMLElement>('app-area-preview')!;
    expect(preview.textContent).toContain('Biên Hòa');
    expect(preview.textContent).toContain('thuộc thành phố Đồng Nai');
    expect(preview.querySelector('img')?.getAttribute('src')).toContain('data:image/svg+xml');
    expect(path.getAttribute('aria-describedby')).toBe('map-area-preview');
    path.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
    fixture.detectChanges();
    expect(page.querySelector('app-area-preview')).toBeNull();
    path.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch', clientX: 250, clientY: 150 }));
    fixture.detectChanges();
    expect(page.querySelector('app-area-preview')).toBeNull();
  });

  it('flips the hover preview near the cursor at the bottom-right edge', () => {
    const result = previewPlacement({ x: 590, y: 490, minX: 8, minY: 8, maxX: 592, maxY: 492 });
    expect(result.x + result.width).toBeLessThan(590);
    expect(result.y + result.height).toBeLessThan(490);
    const small = previewPlacement({ x: 30, y: 30, minX: 8, minY: 8, maxX: 180, maxY: 170 });
    expect(small.x).toBe(8);
    expect(small.y).toBe(8);
    expect(small.width).toBe(172);
    expect(small.height).toBe(162);
  });

  it('opens the search results on focus, filters accent-free names, and closes outside', async () => {
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    const input = page.querySelector<HTMLInputElement>('input[type="search"]')!;

    expect(page.querySelector('.search-results')).toBeNull();
    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect(page.querySelectorAll('.region-item')).toHaveLength(2);

    input.value = 'bien hoa';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.querySelectorAll('.region-item:not(.place-result)')).toHaveLength(1);
    expect(page.querySelector('.region-item:not(.place-result)')?.textContent).toContain('Biên Hòa');
    expect([...page.querySelectorAll('.place-result')].some(result => result.textContent?.includes('Văn miếu Trấn Biên'))).toBe(true);

    input.value = 'da bac';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.querySelector('.region-item')?.textContent).toContain('Đá Bạc');

    document.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    expect(page.querySelector('.search-results')).toBeNull();
  });

  it('previews searched regions, restores map focus, and fits their bounds', async () => {
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    const input = page.querySelector<HTMLInputElement>('input[type="search"]')!;
    input.dispatchEvent(new Event('focus'));
    input.value = 'da bac';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    page.querySelector<HTMLButtonElement>('.region-item:not(.place-result)')!.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.selectedRegion()?.name).toBe('Đá Bạc');
    expect(fixture.componentInstance.showSearchResults()).toBe(false);
    expect(fixture.componentInstance.zoom()).toBeCloseTo(900 / 155);
    expect(fixture.componentInstance.center()).toEqual({ x: 250, y: 250 });
    expect(page.querySelector('dialog[open] h2')?.textContent).toContain('Đá Bạc');
    expect(page.querySelector('.region-cta')?.getAttribute('href')).toBe('/regions/25002');

    page.querySelector<HTMLButtonElement>('.dialog-close')!.click();
    fixture.detectChanges();
    expect(page.querySelector('dialog')).toBeNull();
    expect(fixture.componentInstance.selectedRegion()).toBeNull();
    expect(document.activeElement).toBe(page.querySelector('svg.regions-map'));
  });

  it('navigates directly to the exact locality for map clicks and keyboard selection', async () => {
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const [first, second] = [...page.querySelectorAll<SVGPathElement>('.region')];

    first.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(navigate).toHaveBeenNthCalledWith(1, ['/regions', '25001']);
    second.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(navigate).toHaveBeenNthCalledWith(2, ['/regions', '25002']);
    expect(page.querySelector('dialog')).toBeNull();
  });

  it('keeps discovery collapsed without unmounting it and closes on Escape with focus restoration', async () => {
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    const toggle = page.querySelector<HTMLButtonElement>('.discovery-toggle')!;
    const discovery = page.querySelector<HTMLElement>('.map-discovery-panel')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(discovery.hidden).toBe(true);
    expect(discovery.querySelector('app-map-discovery')).not.toBeNull();

    toggle.click();
    fixture.detectChanges();
    expect(discovery.hidden).toBe(false);
    discovery.querySelector<HTMLButtonElement>('button')!.focus();
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(discovery.hidden).toBe(true);
    expect(document.activeElement).toBe(toggle);
  });

  it('drags the map without selecting the region under the pointer', async () => {
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    const svg = page.querySelector<SVGSVGElement>('svg.regions-map')!;
    const region = page.querySelector<SVGPathElement>('.region')!;
    Object.defineProperty(svg, 'getScreenCTM', { value: () => ({ inverse: () => ({ a: 1, d: 1 }) }) });
    Object.defineProperty(svg, 'setPointerCapture', { value: vi.fn() });
    Object.defineProperty(svg, 'hasPointerCapture', { value: () => true });
    Object.defineProperty(svg, 'releasePointerCapture', { value: vi.fn() });

    const pointer = (x: number, y: number) => ({ button: 0, pointerId: 1, clientX: x, clientY: y,
      currentTarget: svg, preventDefault: vi.fn() }) as unknown as PointerEvent;
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture.componentInstance.onMapPointerDown(pointer(100, 100));
    fixture.componentInstance.onMapPointerMove(pointer(120, 110));
    expect(fixture.componentInstance.dragging()).toBe(true);
    expect(fixture.componentInstance.center()).toEqual({ x: 430, y: 440 });
    fixture.componentInstance.onMapPointerUp(pointer(120, 110));
    fixture.componentInstance.selectRegion(sampleMap.regions[0] as never, { type: 'click', currentTarget: region } as unknown as Event);
    expect(fixture.componentInstance.selectedRegion()).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('zooms around the wheel cursor and respects the zoom limits', async () => {
    const fixture = await readyMap();
    const svg = (fixture.nativeElement as HTMLElement).querySelector<SVGSVGElement>('svg.regions-map')!;
    Object.defineProperty(svg, 'getScreenCTM', { value: () => ({ inverse: () => ({ a: 1, d: 1 }) }) });
    vi.stubGlobal('DOMPoint', class {
      constructor(public x: number, public y: number) {}
      matrixTransform() { return { x: this.x, y: this.y }; }
    });
    const wheel = (deltaY: number) => ({ currentTarget: svg, clientX: 600, clientY: 450,
      deltaY, deltaMode: 0, preventDefault: vi.fn() }) as unknown as WheelEvent;

    for (let i = 0; i < 3; i++) fixture.componentInstance.onMapWheel(wheel(-1000));
    expect(fixture.componentInstance.zoom()).toBe(8);
    expect(fixture.componentInstance.center().x).toBeCloseTo(581.25);
    for (let i = 0; i < 3; i++) fixture.componentInstance.onMapWheel(wheel(1000));
    expect(fixture.componentInstance.zoom()).toBe(1);
    expect(fixture.componentInstance.center().x).toBeCloseTo(450);
  });

  it('filters map pins by topic and opens a sourced landmark from accent-free search', async () => {
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    const click = (label: string) => {
      [...page.querySelectorAll('button')].find(button => button.textContent?.trim() === label)!.click();
      fixture.detectChanges();
    };
    expect(page.querySelectorAll('.place-row')).toHaveLength(24);
    click('Lịch sử');
    expect(page.querySelectorAll('.place-row')).toHaveLength(3);
    expect(page.querySelectorAll('.region')).toHaveLength(2);
    const input = page.querySelector<HTMLInputElement>('input[type="search"]')!;
    input.focus();
    input.value = 'dap tri an';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    const result = page.querySelector<HTMLButtonElement>('.place-result')!;
    expect(result).toBe(document.activeElement);
    result.click();
    await fixture.whenStable();
    expect(page.querySelector('#place-title')?.textContent).toBe('Đập Trị An');
    expect(document.activeElement?.id).toBe('place-title');
    expect(page.querySelector('.place-detail a[href="/regions/26170"]')).not.toBeNull();
    expect(page.querySelector<HTMLAnchorElement>('.place-links a[target="_blank"]')?.href).toContain('https://www.google.com/maps/search/?api=1&query=');
    expect(page.querySelector('.place-detail .source-link')?.getAttribute('href')).toContain('evn.com.vn');
    expect(page.querySelector('.search-results')).toBeNull();
    expect(page.querySelectorAll('.place-row')).toHaveLength(24);
    expect(page.querySelector('.map-pin.active')?.getAttribute('aria-label')).toContain('Đập Trị An');
    click('Đóng');
    expect(page.querySelector('.place-detail')).toBeNull();
    expect(document.activeElement).toBe(input);
  });

  it('opens clustered attractions and persists a saved place for the browser', async () => {
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    const counts = [...page.querySelectorAll<SVGElement>('[data-place-count]')].map(marker => Number(marker.dataset['placeCount']));
    expect(counts.reduce((total, count) => total + count, 0)).toBe(24);
    const cluster = page.querySelector('.place-cluster')!;
    const expectedChoices = Number(cluster.getAttribute('data-place-count'));
    cluster.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await fixture.whenStable();
    expect(page.querySelector('#nearby-title')?.textContent).toContain(`${expectedChoices} địa điểm`);
    expect(page.querySelectorAll('.place-row')).toHaveLength(expectedChoices);
    page.querySelector<HTMLButtonElement>('.nearby-header button')!.click();
    fixture.detectChanges();
    [...page.querySelectorAll<HTMLButtonElement>('.place-row')].find(row => row.textContent?.includes('Khu du lịch Bửu Long'))!.click();
    await fixture.whenStable();
    page.querySelector<HTMLButtonElement>('.save-place')!.click();
    fixture.detectChanges();
    expect(page.querySelector('.save-place')?.getAttribute('aria-pressed')).toBe('true');
    expect(JSON.parse(localStorage.getItem(savedKey)!)).toEqual(['buu-long']);
    const reopened = await readyMap();
    const newPage = reopened.nativeElement as HTMLElement;
    deckButton(newPage, 'Đã lưu').click();
    reopened.detectChanges();
    expect(newPage.querySelectorAll('.place-row')).toHaveLength(1);
    expect(newPage.querySelector('.place-row')?.textContent).toContain('Khu du lịch Bửu Long');
    expect(newPage.querySelectorAll('.map-pin')).toHaveLength(1);
  });

  it('previews a landmark with its photo and description without reading an ungranted position', async () => {
    mockPermission('prompt');
    const locate = vi.fn();
    mockPosition(locate);
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    const row = placeRow(page, 'Khu du lịch Bửu Long');
    row.click();
    await fixture.whenStable();
    const pin = page.querySelector<SVGElement>('.map-pin.active')!;
    hoverPlace(page, pin, 'touch');
    fixture.detectChanges();
    expect(page.querySelector('app-place-preview')).toBeNull();
    expect(page.querySelector('.place-detail img')?.getAttribute('alt')).toContain('Bửu Long');
    expect(page.querySelector('.place-detail figcaption a')?.getAttribute('href')).toContain('commons.wikimedia.org/wiki/File:');

    hoverPlace(page, pin);
    fixture.detectChanges();
    const preview = page.querySelector('app-place-preview')!;
    expect(pin.getAttribute('aria-describedby')).toBe(preview.id);
    expect(preview.querySelector('strong')?.textContent).toBe('Khu du lịch Bửu Long');
    expect(preview.querySelector('img')?.getAttribute('src')).toBe('/places/buu-long.webp');
    expect(preview.querySelector('p')?.textContent?.length).toBeGreaterThan(40);
    expect(preview.querySelector('.place-distance')).toBeNull();
    expect(locate).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledOnce();
    pin.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(page.querySelector('app-place-preview')).toBeNull();
    expect(pin.hasAttribute('aria-describedby')).toBe(false);
  });

  it('omits the photo area for a landmark without a photo', async () => {
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    const row = placeRow(page, 'Căn cứ Tà Thiết');
    hoverPlace(page, row);
    fixture.detectChanges();
    const preview = page.querySelector('app-place-preview')!;
    expect(preview.querySelector('strong')?.textContent).toBe('Căn cứ Tà Thiết');
    expect(preview.querySelector('p')?.textContent).toContain('rừng Lộc Thành');
    expect(preview.querySelector('figure, img')).toBeNull();
    row.click();
    await fixture.whenStable();
    expect(page.querySelector('.place-detail h2')?.textContent).toBe('Căn cứ Tà Thiết');
    expect(page.querySelector('.place-detail figure, .place-detail img')).toBeNull();
  });

  it('hides an unavailable photo and shows the next landmark photo', async () => {
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    hoverPlace(page, placeRow(page, 'Văn miếu Trấn Biên'));
    fixture.detectChanges();
    const preview = page.querySelector('app-place-preview')!;
    expect(preview.querySelector('img')?.getAttribute('src')).toBe('/places/tran-bien.webp');
    preview.querySelector('img')!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(preview.querySelector('figure, img')).toBeNull();
    expect(preview.querySelector('strong')?.textContent).toBe('Văn miếu Trấn Biên');
    hoverPlace(page, placeRow(page, 'Chùa Đại Giác'));
    fixture.detectChanges();
    expect(preview.querySelector('img')?.getAttribute('src')).toBe('/places/dai-giac.webp');
  });

  it('locates Milo after an explicit request and shares the local distance with the landmark details', async () => {
    const permission = mockPermission('prompt');
    let deliver!: PositionCallback;
    const locate = vi.fn((success: PositionCallback) => { deliver = success; });
    mockPosition(locate);
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('.device-pin')).toBeNull();
    expect(locate).not.toHaveBeenCalled();
    deckButton(page, 'Vị trí của tôi').click();
    fixture.detectChanges();
    expect(deckButton(page, 'Vị trí của tôi').disabled).toBe(true);
    permission.state = 'granted';
    permission.dispatchEvent(new Event('change'));
    deliver(position(10.932857, 106.827567));
    await fixture.whenStable();
    expect(locate).toHaveBeenCalledOnce();
    expect(deckButton(page, 'Vị trí của tôi').disabled).toBe(false);
    const marker = page.querySelector('.device-pin');
    expect(marker?.getAttribute('aria-label')).toBe('Vị trí hiện tại của em');
    expect(marker?.querySelector('image')?.getAttribute('href')).toBe('/mascot/milo.svg');

    const row = placeRow(page, 'Khu du lịch Bửu Long');
    hoverPlace(page, row);
    fixture.detectChanges();
    const distance = page.querySelector('app-place-preview .place-distance')?.textContent;
    expect(distance).toContain('4,9 km · đường chim bay');
    row.click();
    await fixture.whenStable();
    expect(page.querySelector('.place-detail .place-distance')?.textContent).toBe(distance);
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('restores an already-granted location and removes position and distance on revocation', async () => {
    const permission = mockPermission('granted');
    const locate = vi.fn((success: PositionCallback) => success(position(10.932857, 106.827567)));
    mockPosition(locate);
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    expect(locate).toHaveBeenCalledOnce();
    expect(page.querySelector('.device-pin')).not.toBeNull();
    const row = placeRow(page, 'Khu du lịch Bửu Long');
    hoverPlace(page, row);
    fixture.detectChanges();
    expect(page.querySelector('app-place-preview .place-distance')).not.toBeNull();
    permission.state = 'denied';
    permission.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(page.querySelector('.device-pin')).toBeNull();
    expect(page.querySelector('app-place-preview')).not.toBeNull();
    expect(page.querySelector('app-place-preview .place-distance')).toBeNull();
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('drops an in-flight device fix after permission is denied before starting a route request', async () => {
    const permission = mockPermission('prompt');
    let deliver!: PositionCallback;
    mockPosition(success => { deliver = success; });
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    deckButton(page, 'Đường đi').click();
    fixture.detectChanges();
    pickRoutePlace(fixture, 1, 'tri-an');
    deckButton(page, 'Tìm đường').click();
    permission.state = 'denied';
    permission.dispatchEvent(new Event('change'));
    deliver(position(10.95, 106.85));
    await fixture.whenStable();
    expect(page.querySelector('.route-error')?.textContent).toContain('chưa cấp quyền');
    expect(page.querySelector('.device-pin, .road-route')).toBeNull();
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('asks for location only on submit and displays the real route result for three ordered points', async () => {
    const locate = vi.fn((success: PositionCallback) => success(position(10.932857, 106.827567)));
    mockPosition(locate);
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    deckButton(page, 'Đường đi').click();
    fixture.detectChanges();
    expect(page.querySelector<HTMLSelectElement>('#route-point-0')?.value).toBe('device');
    expect(page.textContent).not.toContain('Hành trình');
    pickRoutePlace(fixture, 1, 'giang-dien');
    deckButton(page, '＋ Thêm điểm dừng').click();
    fixture.detectChanges();
    pickRoutePlace(fixture, 2, 'tri-an');
    deckButton(page, 'Xe đạp').click();
    fixture.detectChanges();
    expect(locate).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledOnce();

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true, status: 200,
      json: async () => ({
        code: 'Ok',
        routes: [{
          distance: 62150, duration: 8100,
          legs: [{ distance: 30000, duration: 4200 }, { distance: 32150, duration: 3900 }],
          geometry: { type: 'LineString', coordinates: [[106.8276, 10.9329], [106.85, 10.97], [106.98736, 10.91947], [106.98389, 11.10528]] },
        }],
        waypoints: [{ distance: 2 }, { distance: 11 }, { distance: 520 }],
      }),
    } as Response);
    deckButton(page, 'Tìm đường').click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(page.querySelector('.road-route')).not.toBeNull();
    }, { timeout: 3500 });
    expect(locate).toHaveBeenCalledOnce();
    const [quoted, options] = vi.mocked(fetch).mock.calls[1];
    const url = new URL(String(quoted));
    expect(url.host).toBe('routing.openstreetmap.de');
    expect(url.pathname).toBe('/routed-bike/route/v1/driving/106.82760,10.93290;106.98736,10.91947;106.98389,11.10528');
    expect(options).toMatchObject({ credentials: 'omit', cache: 'no-store' });
    expect(page.querySelector('.route-summary strong')?.textContent).toBe('2 giờ 15 phút');
    expect(page.querySelector('.route-summary')?.textContent).toContain('62,2 km');
    expect(page.querySelectorAll('.route-legs li')).toHaveLength(2);
    expect(page.querySelectorAll('.route-pin')).toHaveLength(3);
    expect(page.querySelector('.route-result')?.textContent).toContain('520 m');
    const fallback = new URL(page.querySelector<HTMLAnchorElement>('.google-link')!.href);
    expect(fallback.searchParams.get('origin')).toBeNull();
    expect(fallback.searchParams.get('waypoints')).toBe('10.91947,106.98736');
    expect(fallback.searchParams.get('destination')).toBe('11.10528,106.98389');

    pickRoutePlace(fixture, 2, 'buu-long');
    expect(page.querySelector('.road-route')).toBeNull();
    expect(page.querySelector('.route-pin[aria-label*="Vị trí hiện tại"]')).toBeNull();
  });

  it('handles denied location and lets keyboard users choose a point on the map', async () => {
    const locate = vi.fn((_success: PositionCallback, denied: PositionErrorCallback) => denied({ code: 1 } as GeolocationPositionError));
    mockPosition(locate);
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    deckButton(page, 'Đường đi').click();
    fixture.detectChanges();
    pickRoutePlace(fixture, 1, 'tri-an');
    deckButton(page, 'Tìm đường').click();
    await fixture.whenStable();
    expect(page.querySelector('.route-error')?.textContent).toContain('chưa cấp quyền');
    expect(fetch).toHaveBeenCalledOnce();
    page.querySelector<HTMLButtonElement>('.stop-input button')!.click();
    fixture.detectChanges();
    const svg = page.querySelector('svg.picking')!;
    expect(document.activeElement).toBe(svg);
    expect(page.querySelector('.map-notices .map-callout[aria-hidden="true"]')?.textContent).toContain('Chọn điểm A');
    svg.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await fixture.whenStable();
    expect(page.querySelector<HTMLSelectElement>('#route-point-0')?.value).toBe('map-point');
    expect(document.activeElement?.id).toBe('route-point-0');
    const fallback = new URL(page.querySelector<HTMLAnchorElement>('.google-link')!.href);
    expect(fallback.searchParams.get('origin')).toMatch(/^11\.[0-9]+,106\.[0-9]+$/);
    expect(page.querySelector('.route-error')).toBeNull();
    expect(deckButton(page, 'Tìm đường').disabled).toBe(false);
  });

  it('keeps a late authorized position local when the user exits directions', async () => {
    let locateSuccess!: PositionCallback;
    mockPosition(success => { locateSuccess = success; });
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    deckButton(page, 'Đường đi').click();
    fixture.detectChanges();
    pickRoutePlace(fixture, 1, 'son-tien');
    deckButton(page, 'Tìm đường').click();
    fixture.detectChanges();
    expect(page.querySelector('.route-hint')?.textContent).toContain('xác định vị trí');
    deckButton(page, 'Địa điểm').click();
    fixture.detectChanges();
    locateSuccess(position(10.95, 106.85));
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(page.querySelector('.device-pin')).not.toBeNull();
    });
    expect(fetch).toHaveBeenCalledOnce();
    expect(page.querySelector('.road-route, .route-pin')).toBeNull();
  });

  it('keeps a manual route available in Google Maps when the provider has no route', async () => {
    const locate = vi.fn();
    mockPosition(locate);
    const fixture = await readyMap();
    const page = fixture.nativeElement as HTMLElement;
    deckButton(page, 'Đường đi').click();
    fixture.detectChanges();
    pickRoutePlace(fixture, 0, 'buu-long');
    pickRoutePlace(fixture, 1, 'dao-o');
    vi.mocked(fetch).mockResolvedValueOnce({
      status: 400, json: async () => ({ code: 'NoRoute' }),
    } as Response);
    deckButton(page, 'Tìm đường').click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(page.querySelector('.route-error')?.textContent).toContain('Chưa tìm được tuyến');
    }, { timeout: 3500 });
    expect(locate).not.toHaveBeenCalled();
    expect(page.querySelector('.road-route')).toBeNull();
    const fallback = new URL(page.querySelector<HTMLAnchorElement>('.google-link')!.href);
    expect(fallback.searchParams.get('origin')).toBe('10.963,106.79441');
    expect(fallback.searchParams.get('destination')).toBe('11.11174,107.10341');
  });

  it('can retry a failed request for shared map data', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error('offline'));
    const fixture = TestBed.createComponent(MapPage);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Chưa tải được bản đồ');
    page.querySelector<HTMLButtonElement>('.primary-button')!.click();
    await vi.waitFor(() => expect(fixture.componentInstance.loadState()).toBe('ready'));
    fixture.detectChanges();
    expect(page.querySelectorAll('.place-row')).toHaveLength(24);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
