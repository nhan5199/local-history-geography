import { TestBed } from '@angular/core/testing';
import { RegionArt } from './region-art';

describe('region scenery and attribution', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('credits a local photo, keeps the boundary, and honestly labels a failed-photo fallback', async () => {
    await TestBed.configureTestingModule({ imports: [RegionArt] }).compileComponents();
    const fixture = TestBed.createComponent(RegionArt);
    fixture.componentRef.setInput('region', { id: '26170', name: 'Trị An', type: 'Phường', path: 'M0 0h100v100H0Z', cx: 50, cy: 50 });
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const image = page.querySelector('.landscape-image') as HTMLImageElement;
    expect(image.getAttribute('src')).toBe('/scenery/tri-an.jpg');
    expect(page.querySelector('figcaption')?.textContent).toContain('MinhVN123');
    expect(page.querySelector('figcaption a')?.getAttribute('href')).toContain('commons.wikimedia.org');
    expect(page.querySelector('.boundary img')?.getAttribute('alt')).toBe('Sơ đồ ranh giới phường Trị An');
    image.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(image.getAttribute('src')).toContain('data:image/svg+xml');
    expect(page.querySelector('figcaption')?.textContent).toContain('không phải ảnh chụp địa phương');
    expect(page.querySelector('figcaption a')).toBeNull();
    fixture.componentRef.setInput('region', { id: '26122', name: 'Nam Cát Tiên', type: 'Xã', path: 'M0 0h100v100H0Z', cx: 50, cy: 50 });
    await fixture.whenStable();
    expect(image.getAttribute('src')).toBe('/scenery/cat-tien.jpg');
    expect(page.querySelector('figcaption')?.textContent).toContain('Vyacheslav Argenberg');
  });
});
