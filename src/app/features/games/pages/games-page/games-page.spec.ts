import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QuestionLibraryService } from '../../../../core/firebase/question-library.service';
import type { LearningQuestion, QuestionSet } from '../../../../core/firebase/question.models';
import { GamesPage } from './games-page';

const makeQuestion = (type: LearningQuestion['type'], options: string[], answers: string[]): LearningQuestion => ({
  id: type, type, prompt: 'Câu hỏi thử', options, answers, explanation: '',
});
const makeSet = (question: LearningQuestion): QuestionSet => ({
  id: 'test', title: 'Vòng thử', mode: 'game', questions: [question], createdAt: 1, createdBy: 'test',
});

async function open(question: LearningQuestion) {
  await TestBed.configureTestingModule({
    imports: [GamesPage],
    providers: [provideRouter([]), { provide: QuestionLibraryService, useValue: { list: async () => [] } }],
  }).compileComponents();
  const fixture = TestBed.createComponent(GamesPage);
  fixture.detectChanges();
  fixture.componentInstance.start(makeSet(question));
  fixture.detectChanges();
  await fixture.whenStable();
  return { fixture, component: fixture.componentInstance, page: fixture.nativeElement as HTMLElement };
}

function pointer(type: string, x: number, y: number): Event {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperties(event, {
    pointerId: { value: 1 }, button: { value: 0 }, clientX: { value: x }, clientY: { value: y },
  });
  return event;
}

describe('GamesPage interactions', () => {
  const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', class {
      observe() {}
      disconnect() {}
    });
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { callback(0); return 1; });
    vi.stubGlobal('cancelAnimationFrame', () => {});
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    HTMLElement.prototype.scrollIntoView = vi.fn();
  });
  afterEach(() => {
    Reflect.deleteProperty(document, 'elementFromPoint');
    if (originalScrollIntoView) HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
    else Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
    vi.unstubAllGlobals();
  });

  it('shows only games for the selected subject and restores the full catalog on reset', async () => {
    // Catalog transitions schedule Angular rendering; a synchronous frame mock re-enters it.
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => setTimeout(() => callback(0), 0));
    vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
    const { fixture, component, page } = await open(makeQuestion('single', ['A', 'B'], ['A']));
    const maths = makeSet({ ...makeQuestion('single', ['1', '2'], ['2']), subject: 'Toán' });
    component.sets.set([maths, { ...maths, id: 'language', title: 'Tiếng Việt', questions: [{ ...maths.questions[0], subject: 'Tiếng Việt' }] }]);
    component.backToCatalog();
    fixture.detectChanges();
    const select = page.querySelector<HTMLSelectElement>('app-subject-filter select')!;
    select.value = 'subject:toán';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(component.filteredSets().map(set => set.id)).toEqual(['test']);
    expect(page.querySelector('.catalog-section .door-meta')?.textContent).toContain('Toán');
    expect(component.filteredDemos()).toEqual([]);
    page.querySelector<HTMLButtonElement>('app-subject-filter button')!.click();
    fixture.detectChanges();
    expect(component.filteredSets()).toHaveLength(2);
    expect(component.filteredDemos().length).toBeGreaterThan(0);
  });

  it('opens the exact visible door after its animation and ignores a second press', async () => {
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => setTimeout(() => callback(0), 0));
    vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const first = makeSet(makeQuestion('single', ['Một', 'Hai'], ['Một']));
    const other = { ...first, id: 'second', title: 'Vòng thứ hai' };
    await TestBed.configureTestingModule({
      imports: [GamesPage],
      providers: [provideRouter([{ path: 'games', component: GamesPage }]),
        { provide: QuestionLibraryService, useValue: { list: async () => [first, other] } }],
    }).compileComponents();
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/games', GamesPage);
    harness.detectChanges();
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate');
    const catalog = harness.routeNativeElement!;
    const door = catalog.querySelector<HTMLButtonElement>('[data-game-door="lop:test"]')!;
    const second = catalog.querySelector<HTMLButtonElement>('[data-game-door="lop:second"]')!;
    door.click();
    second.click();
    harness.detectChanges();
    expect(component.openingDoor()).toBe('lop:test');
    expect(door.classList.contains('door-opening')).toBe(true);
    expect(second.getAttribute('aria-disabled')).toBe('true');
    expect(router.url).toBe('/games');
    await vi.waitFor(() => expect(router.url).toBe('/games?vong=test'));
    harness.detectChanges();
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(component.activeSet()?.id).toBe(first.id);
    expect(harness.routeNativeElement?.querySelector('#question-title')?.textContent).toContain(first.questions[0].prompt);
  });

  it('deep links to a demo, returns focus to its door, and explains a missing round', async () => {
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => setTimeout(() => callback(0), 0));
    vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
    await TestBed.configureTestingModule({
      imports: [GamesPage],
      providers: [provideRouter([{ path: 'games', component: GamesPage }]),
        { provide: QuestionLibraryService, useValue: { list: async () => [] } }],
    }).compileComponents();
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/games?vong=demo-game&mau=1', GamesPage);
    expect(component.activeSet()?.id).toBe('demo-game');
    harness.routeNativeElement?.querySelector<HTMLButtonElement>('.stage-back')?.click();
    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/games'));
    harness.detectChanges();
    expect(component.activeSet()).toBeNull();
    expect(harness.routeNativeElement?.querySelector('[data-game-door="mau:demo-game"]')).toBe(document.activeElement);
    await harness.navigateByUrl('/games?vong=missing', GamesPage);
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Không tìm thấy vòng chơi này');
  });

  it('reorders on pointer release and supports focused keyboard movement', async () => {
    const { fixture, component, page } = await open(makeQuestion('order', ['Một', 'Hai', 'Ba'], ['Một', 'Hai', 'Ba']));
    const before = [...component.ordered()];
    const rows = page.querySelectorAll<HTMLElement>('[data-order-index]');
    rows[0].setPointerCapture = vi.fn();
    rows[0].hasPointerCapture = vi.fn(() => false);
    document.elementFromPoint = vi.fn(() => rows[1]);
    rows[0].dispatchEvent(pointer('pointerdown', 10, 10));
    rows[0].dispatchEvent(pointer('pointermove', 10, 60));
    fixture.detectChanges();
    expect(rows[1].classList.contains('is-drop-target')).toBe(true);
    rows[0].dispatchEvent(pointer('pointerup', 10, 60));
    fixture.detectChanges();
    expect(component.ordered()).toEqual([before[1], before[0], before[2]]);
    expect(page.querySelector('.move-controls')).toBeNull();

    page.querySelector<HTMLElement>('[data-order-index="1"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(component.ordered()).toEqual(before);
    fixture.destroy();
  });

  it('draws a connector, reassigns it, and removes it from either endpoint', async () => {
    const { fixture, component, page } = await open(makeQuestion('match', ['Trái A', 'Trái B'], ['Phải A', 'Phải B']));
    const grid = page.querySelector<HTMLElement>('.match-grid')!;
    const left = page.querySelectorAll<HTMLElement>('[data-match-left]');
    const right = page.querySelectorAll<HTMLElement>('[data-match-right]');
    grid.getBoundingClientRect = vi.fn(() => ({ left: 0, top: 0, right: 400, bottom: 200, width: 400, height: 200, x: 0, y: 0, toJSON: () => {} }));
    left.forEach((card, index) => { card.getBoundingClientRect = vi.fn(() => ({ left: 0, top: index * 70, right: 150, bottom: index * 70 + 60, width: 150, height: 60, x: 0, y: index * 70, toJSON: () => {} })); });
    right.forEach((card, index) => { card.getBoundingClientRect = vi.fn(() => ({ left: 250, top: index * 70, right: 400, bottom: index * 70 + 60, width: 150, height: 60, x: 250, y: index * 70, toJSON: () => {} })); });
    const id = Number(right[0].dataset['matchRight']);
    left[0].click(); fixture.detectChanges();
    right[0].click(); fixture.detectChanges();
    expect(page.querySelectorAll('.match-lines path')).toHaveLength(1);
    expect(page.querySelector('.match-lines path')?.getAttribute('d')).toContain('M 150 30');

    left[1].click(); fixture.detectChanges();
    right[0].click(); fixture.detectChanges();
    expect(component.matches()).toEqual([null, id]);
    expect(page.querySelectorAll('.match-lines path')).toHaveLength(1);
    right[0].click(); fixture.detectChanges();
    expect(component.matches()).toEqual([null, null]);
    expect(page.querySelectorAll('.match-lines path')).toHaveLength(0);
    left[0].click(); fixture.detectChanges();
    right[0].click(); fixture.detectChanges();
    left[0].click(); fixture.detectChanges();
    expect(component.matches()).toEqual([null, null]);
    fixture.destroy();
  });

  it('shows one slot per Vietnamese grapheme and accepts a longer answer variant', async () => {
    const { fixture, component, page } = await open(makeQuestion('fill', [], ['Đông', 'hướng Đông']));
    const input = page.querySelector<HTMLInputElement>('#game-fill')!;
    expect(page.querySelectorAll('.fill-slots span')).toHaveLength(4);
    input.value = 'Đo\u0302ng';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(component.filled().normalize('NFC')).toBe('Đông');
    expect(page.querySelectorAll('.fill-slots span')).toHaveLength(4);
    input.value = 'hướng đông';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(page.querySelectorAll('.fill-slots span')).toHaveLength(10);
    page.querySelector<HTMLButtonElement>('.action')!.click();
    expect(component.correct()).toBe(true);

    component.start(makeSet(makeQuestion('fill', [], ['Đồng Nai', 'Đồng'])));
    fixture.detectChanges();
    const shorter = page.querySelector<HTMLInputElement>('#game-fill')!;
    shorter.value = 'Đồng';
    shorter.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(page.querySelectorAll('.fill-slots span')).toHaveLength(4);
    expect([...page.querySelectorAll('.fill-slots span')].map(slot => slot.textContent).join('')).toBe('Đồng');
    fixture.destroy();
  });
});
