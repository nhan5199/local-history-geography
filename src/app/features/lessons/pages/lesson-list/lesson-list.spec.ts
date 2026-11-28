import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { LESSON_ROUTES } from '../../lessons.routes';
import { LessonList } from './lesson-list';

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

  it('finds Vietnamese topics without accents and resets before reaching an empty state', async () => {
    const harness = await RouterTestingHarness.create('/lessons');
    const page = harness.routeNativeElement!;
    const search = page.querySelector<HTMLInputElement>('.search-box input')!;
    expect(page.querySelector('.reset-filter')).toBeNull();
    search.value = 'dia ly';
    search.dispatchEvent(new Event('input'));
    await harness.fixture.whenStable();
    expect(page.querySelectorAll('.lesson-card')).toHaveLength(4);
    expect(page.querySelector('[role="status"]')?.textContent).toContain('4 bài học phù hợp');
    expect(page.querySelector('.empty-state')).toBeNull();
    page.querySelector<HTMLButtonElement>('.reset-filter')!.click();
    await harness.fixture.whenStable();
    expect(page.querySelectorAll('.lesson-card')).toHaveLength(10);
    expect(search.value).toBe('');
    expect(document.activeElement).toBe(search);
    expect(page.querySelector('.reset-filter')).toBeNull();
  });

  it('clears region, topic and text filters together and restores keyboard focus', async () => {
    const harness = await RouterTestingHarness.create();
    const list = await harness.navigateByUrl('/lessons?region=unknown', LessonList);
    list.activeCategory.set('History');
    list.searchTerm.set('no matching lesson');
    await harness.fixture.whenStable();
    const page = harness.routeNativeElement!;
    expect(page.querySelectorAll('.lesson-card')).toHaveLength(0);
    page.querySelector<HTMLButtonElement>('.empty-state button')!.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/lessons');
    expect(page.querySelectorAll('.lesson-card')).toHaveLength(10);
    expect(page.querySelector('.filter-button[aria-pressed="true"]')?.textContent?.trim()).toBe('Tất cả');
    expect(page.querySelector<HTMLInputElement>('app-region-filter input')?.value).toBe('');
    expect(document.activeElement).toBe(page.querySelector('.search-box input'));
  });
});
