import { EXPEDITIONS } from '../../utils/expeditions';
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

  describe('Milo expeditions', () => {
    beforeEach(() => {
      // Keep Angular's scheduler asynchronous during signal updates.
      vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => setTimeout(() => callback(0), 0));
      vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
    });

    it('rotates across North, grades once and starts replay on the original bearing', async () => {
      const { component, fixture, page } = await open(EXPEDITIONS[0].questions[0]);
      expect(page.querySelector('.dial')).not.toBeNull();
      expect(component.ready()).toBe(false);
      component.rotate(-1);
      expect(component.heading()).toBe('Tây');
      component.rotate(1);
      component.rotate(1);
      expect(component.heading()).toBe('Đông');
      component.check();
      component.rotate(1);
      component.check();
      expect(component.score()).toBe(10);
      expect(component.heading()).toBe('Đông');
      component.start(component.activeSet()!);
      fixture.detectChanges();
      expect(component.heading()).toBe('Bắc');
      expect(component.ready()).toBe(false);
      expect(component.score()).toBe(0);
    });

    it('hides memory answers, resets after peeking and prevents over-selection', async () => {
      const { component, fixture, page } = await open(EXPEDITIONS[1].questions[0]);
      expect(page.querySelector('.pack-study')).not.toBeNull();
      component.choose('Mũ');
      expect(component.selected()).toEqual([]);
      component.toggleRecall();
      fixture.detectChanges();
      expect(page.querySelector('.satchel')).toBeNull();
      component.choose('Mũ');
      component.toggleRecall();
      expect(component.selected()).toEqual([]);
      component.toggleRecall();
      component.choose('Mũ');
      expect(component.ready()).toBe(false);
      component.choose('Bình nước');
      component.choose('Trống');
      expect(component.selected()).toEqual(['Mũ', 'Bình nước']);
      component.choose('Mũ');
      component.choose('Trống');
      component.check();
      expect(component.correct()).toBe(false);
      component.toggleRecall();
      expect(component.recalling()).toBe(true);
      component.start(component.activeSet()!);
      expect(component.recalling()).toBe(false);
      expect(component.selected()).toEqual([]);
    });

    it('falls back to the standard renderer when optional metadata is incomplete', async () => {
      const { component } = await open({...EXPEDITIONS[0].questions[0], context: undefined});
      expect(component.mechanic()).toBe(null);
      component.start(makeSet({...EXPEDITIONS[1].questions[0], topic: 'Dã ngoại'}));
      expect(component.mechanic()).toBe(null);
    });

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
    page.querySelector<HTMLElement>('.order-list')!.getBoundingClientRect =
      () => new DOMRect(0, 0, 300, 150);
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
    expect(page.querySelectorAll('.move-controls button')).toHaveLength(6);

    page.querySelector<HTMLElement>('[data-order-index="1"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(component.ordered()).toEqual(before);
    fixture.destroy();
  });

  it('moves by button without starting a drag, follows focus and locks after checking', async () => {
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => setTimeout(() => callback(0), 0));
    vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
    const { fixture, component, page } = await open(makeQuestion('order', ['Một', 'Hai', 'Ba'], ['Một', 'Hai', 'Ba']));
    component.ordered.set(['Hai', 'Một', 'Ba']);
    fixture.detectChanges();
    const rows = page.querySelectorAll<HTMLElement>('[data-order-index]');
    const buttons = page.querySelectorAll<HTMLButtonElement>('.move-controls button');
    expect(buttons).toHaveLength(6);
    expect(buttons[0].disabled).toBe(true);
    expect(buttons[5].disabled).toBe(true);
    expect(buttons[1].getAttribute('aria-label')).toContain('Hai');
    rows[0].setPointerCapture = vi.fn();
    buttons[1].dispatchEvent(pointer('pointerdown', 120, 10));
    expect(rows[0].setPointerCapture).not.toHaveBeenCalled();
    buttons[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(component.ordered()).toEqual(['Hai', 'Một', 'Ba']);
    buttons[1].click();
    fixture.detectChanges();
    expect(component.ordered()).toEqual(['Một', 'Hai', 'Ba']);
    expect(document.activeElement).toBe(rows[1]);
    expect(page.querySelector('.order-status')?.textContent).toContain('Hai: vị trí 2/3');
    buttons[2].click();
    fixture.detectChanges();
    expect(component.ordered()).toEqual(['Hai', 'Một', 'Ba']);
    expect(document.activeElement).toBe(rows[0]);
    buttons[1].click();
    fixture.detectChanges();
    component.check();
    fixture.detectChanges();
    expect(component.score()).toBe(10);
    expect(document.activeElement).toBe(page.querySelector('.question-panel .action'));
    expect([...buttons].every(button => button.disabled)).toBe(true);
    buttons[1].click();
    rows[0].dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowDown', bubbles: true}));
    component.moveItem(1, 2);
    expect(component.ordered()).toEqual(['Một', 'Hai', 'Ba']);
    component.start(makeSet(makeQuestion('order', ['A', 'B'], ['A', 'B'])));
    fixture.detectChanges();
    expect(page.querySelector('.order-status')?.textContent).toBe('');
    fixture.destroy();
  });

  it('keeps the fill field visible and gradeable without Intl.Segmenter', async () => {
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => setTimeout(() => callback(0), 0));
    vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
    vi.stubGlobal('Intl', Object.create(Intl, { Segmenter: {value: undefined} }));
    const { fixture, component, page } = await open(makeQuestion('fill', [], ['Đồng']));
    const field = page.querySelector<HTMLInputElement>('input#game-fill')!;
    expect(field.classList.contains('fill-input')).toBe(true);
    expect(page.querySelector('.fill-slots')).toBeNull();
    expect(page.querySelector('label[for="game-fill"]')?.textContent).toBe('Từ còn thiếu');
    field.value = 'Đồng'.normalize('NFD');
    field.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    page.querySelector<HTMLButtonElement>('.action')!.click();
    fixture.detectChanges();
    expect(component.correct()).toBe(true);
    expect(component.score()).toBe(10);
    await fixture.whenStable();
    expect(field.disabled).toBe(true);
    fixture.destroy();
  });

  it('clears the highlight and keeps the answer when the pointer leaves the list', async () => {
    const { fixture, component, page } = await open(makeQuestion('order', ['Nai', 'Đồng'], ['Đồng', 'Nai']));
    const before = [...component.ordered()];
    const rows = page.querySelectorAll<HTMLElement>('[data-order-index]');
    page.querySelector<HTMLElement>('.order-list')!.getBoundingClientRect =
      () => new DOMRect(10, 20, 240, 140);
    rows[0].setPointerCapture = vi.fn();
    rows[0].hasPointerCapture = vi.fn(() => false);
    document.elementFromPoint = vi.fn(() => rows[1]);

    for (const [x, y] of [[100, 180], [100, 10], [5, 120], [260, 120]]) {
      rows[0].dispatchEvent(pointer('pointerdown', 100, 50));
      rows[0].dispatchEvent(pointer('pointermove', 100, 120));
      expect(component.dropTarget()).toBe(1);
      rows[0].dispatchEvent(pointer('pointermove', x, y));
      expect(component.dropTarget()).toBeNull();
      rows[0].dispatchEvent(pointer('pointerup', x, y));
      expect(component.dragging()).toBeNull();
      expect(component.ordered()).toEqual(before);
    }
    // A quick release may carry a later coordinate than the final move event.
    rows[0].dispatchEvent(pointer('pointerdown', 100, 50));
    rows[0].dispatchEvent(pointer('pointermove', 100, 120));
    rows[0].dispatchEvent(pointer('pointerup', 100, 185));
    expect(component.ordered()).toEqual(before);

    rows[0].dispatchEvent(pointer('pointerdown', 100, 50));
    rows[0].dispatchEvent(pointer('pointermove', 100, 185));
    rows[0].dispatchEvent(pointer('pointermove', 100, 120));
    rows[0].dispatchEvent(pointer('pointerup', 100, 120));
    expect(component.ordered()).toEqual([...before].reverse());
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
