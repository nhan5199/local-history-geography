import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { LESSON_ROUTES } from '../../lessons.routes';
import { LessonList } from './lesson-list';
import { buildTrailPath } from './lesson-trail-path';

describe('lesson library', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [LessonList], providers: [provideRouter(LESSON_ROUTES)] }).compileComponents();
  });

  it('opens the introduction, the lesson catalog, a lesson, and the return route', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/about');
    expect(harness.routeNativeElement?.querySelector('.hero')).not.toBeNull();
    expect(harness.routeNativeElement?.querySelector('.primary-cta')?.getAttribute('href')).toBe('/lessons');

    await harness.navigateByUrl('/lessons');
    const catalog = harness.routeNativeElement!;
    expect(catalog.querySelector('.hero')).toBeNull();
    expect(catalog.querySelector('h1')?.textContent).toContain('Cùng khám phá bài học');
    expect(catalog.querySelectorAll('.lesson-card')).toHaveLength(10);
    expect(catalog.querySelector('.sample-pill')?.textContent).toContain('mẫu');
    const lessonUrl = catalog.querySelector('a.lesson-card')!.getAttribute('href')!;
    await harness.navigateByUrl(lessonUrl);
    expect(harness.routeNativeElement?.querySelector('.lesson-page')).not.toBeNull();
    const returnUrl = harness.routeNativeElement!.querySelector('.back-link')!.getAttribute('href')!;
    expect(returnUrl).toBe('/lessons');
    await harness.navigateByUrl(returnUrl);
    expect(harness.routeNativeElement?.querySelectorAll('.lesson-card')).toHaveLength(10);
  });

  it('filters by topic and search text', () => {
    const fixture = TestBed.createComponent(LessonList);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelectorAll('.lesson-card')).toHaveLength(10);

    const historyButton = [...page.querySelectorAll<HTMLButtonElement>('.filter-button')]
      .find(button => button.textContent?.trim() === 'Lịch sử');
    historyButton?.click();
    fixture.detectChanges();
    expect(page.querySelectorAll('.lesson-card')).toHaveLength(6);

    const search = page.querySelector<HTMLInputElement>('.search-box input[type="search"]')!;
    search.value = 'landmark';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.querySelectorAll('.lesson-card')).toHaveLength(1);
    expect(page.querySelector('.lesson-card h3')?.textContent).toContain('Stories of a landmark');
    search.value = 'no matching lesson';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.querySelectorAll('.lesson-card')).toHaveLength(0);
    page.querySelector<HTMLButtonElement>('.empty-state button')!.click();
    fixture.detectChanges();
    expect(page.querySelectorAll('.lesson-card')).toHaveLength(10);
    expect(search.value).toBe('');
  });

  it('lists the ten stops once in lesson order, without search, filters or a slide', async () => {
    const harness = await RouterTestingHarness.create('/lessons');
    const page = harness.routeNativeElement!;
    const stops = [...page.querySelectorAll<HTMLElement>('.field-stop')];
    expect(stops).toHaveLength(10);
    expect(page.querySelector('ol[aria-labelledby="field-route-title"]')).not.toBeNull();
    expect(stops[0].querySelector('.field-marker')?.textContent?.trim()).toBe('Trạm 1');
    expect(stops[0].querySelector('a')?.getAttribute('href')).toBe('/lessons/cu-lao-pho');
    expect(new Set(stops.map(stop => stop.querySelector('a')?.getAttribute('href'))).size).toBe(10);
    expect(stops.every(stop => stop.querySelectorAll('a:not([tabindex="-1"])').length === 1)).toBe(true);
    expect(page.querySelector('.field-banner img')?.getAttribute('src')).toBe('/scenery/cat-tien.jpg');
    expect(page.querySelector('[role="search"], input[type="search"], .filter-button, .slide-dots, .postcard-track')).toBeNull();
  });

  it('staggers the desktop stops while preserving DOM navigation order', async () => {
    const harness = await RouterTestingHarness.create('/lessons');
    const stops = [...harness.routeNativeElement!.querySelectorAll<HTMLElement>('.field-stop')];
    expect(stops.slice(0, 7).map(stop => stop.style.getPropertyValue('--stop-col'))).toEqual(['2', '11', '20', '18', '10', '2', '3']);
    expect(stops.slice(0, 7).map(stop => stop.style.getPropertyValue('--stop-row'))).toEqual(['1', '1', '1', '2', '2', '2', '3']);
    expect(new Set(stops.slice(0, 7).map(stop => stop.style.getPropertyValue('--stop-shift'))).size).toBe(7);
  });

  it('draws through every badge center with curved legs on both viewport modes', () => {
    const points = [{ x: 23, y: 27 }, { x: 133, y: 65 }, { x: 222, y: 44 }, { x: 202, y: 181 }];
    for (const narrow of [false, true]) {
      const path = buildTrailPath(points, 280, narrow);
      expect(path.startsWith('M 23 27 C ')).toBe(true);
      expect(path.split(/ C /).map(segment => segment.split(' ').slice(-2).join(' ')))
        .toEqual(narrow ? ['23 27', '133 65', '222 44', '202 181'] : ['23 27', '133 65', '222 44', '273 112.5', '202 181']);
      expect(path).not.toContain(' L ');
    }
    expect(buildTrailPath(points.slice(0, 1), 280, false)).toBe('');
  });

  it('keeps incoming regional links usable, with a way back to every lesson but no search', async () => {
    const harness = await RouterTestingHarness.create('/lessons?region=unknown');
    const page = harness.routeNativeElement!;
    expect(page.querySelectorAll('.field-stop')).toHaveLength(0);
    expect(page.querySelector('.empty-state')?.textContent).toContain('Chưa có trạm');
    expect(page.querySelector('[role="search"]')).toBeNull();
    const clear = page.querySelector<HTMLAnchorElement>('.field-reset')!;
    expect(clear.getAttribute('href')).toBe('/lessons');
    clear.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/lessons');
    expect(page.querySelectorAll('.field-stop')).toHaveLength(10);
  });
});
