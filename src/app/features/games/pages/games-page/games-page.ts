import { choiceText } from '../../../../shared/data-access/choice-label';
import { CatalogHeader, matchesCatalogTitle } from '../../../../shared/components/catalog-header/catalog-header';
import { Reveal } from '../../../../shared/directives/reveal';
import { RegionDiscovery } from '../../../../shared/data-access/region-discovery';
import { RegionFilter } from '../../../../shared/components/region-filter/region-filter';
import { SubjectFilter } from '../../../../shared/components/subject-filter/subject-filter';
import { matchesSubject, setSubjectLabel } from '../../../../core/firebase/question-subjects';
import { Component, DestroyRef, ElementRef, Injector, afterNextRender, computed, effect, inject, runInInjectionContext, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { QuestionLibraryService } from '../../../../core/firebase/question-library.service';
import type { LearningQuestion, QuestionSet } from '../../../../core/firebase/question.models';
import { DEMO_QUESTION_SETS } from '../../../questions/data/demo-question-sets';
import { EXPEDITIONS, HEADINGS, expedition } from '../../utils/expeditions';
import { isGameAnswerCorrect, type GameResponse } from '../../utils/game-scoring';

interface MatchChoice { id: number; text: string }
interface MatchLine { left: number; right: number; path: string }
interface FillSlot { key: number; text: string; space: boolean }

function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

@Component({
  selector: 'app-games-page',
  imports: [CatalogHeader, Reveal, NgTemplateOutlet, FormsModule, RegionFilter, SubjectFilter],
  templateUrl: './games-page.html',
  styleUrls: ['./games-page.scss', './games-stage.scss', './games-controls.scss', './games-interactions.scss', './games-doors.scss', './games-expeditions.scss'],
})
export class GamesPage {
  readonly query = signal('');
  readonly regionFilter = new RegionDiscovery();
  readonly subject = signal('');
  readonly subjectQuestions = computed(() => [...this.sets(), ...this.demoSets].flatMap(set => set.questions));
  readonly setSubjectLabel = setSubjectLabel;
  readonly filteredSets = computed(() => this.sets().filter(set => matchesCatalogTitle(set.title, this.query()) && matchesSubject(set, this.subject()) && this.regionFilter.matches(set, `${set.title} ${set.questions.map(question => question.prompt).join(' ')}`)));
  readonly filteredDemos = computed(() => this.demoSets.filter(set => matchesCatalogTitle(set.title, this.query()) && matchesSubject(set, this.subject()) && this.regionFilter.matches(set, set.title)));
  private readonly library = inject(QuestionLibraryService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  private loadId = 0;
  private doorwayTimer: ReturnType<typeof setTimeout> | null = null;
  private routeRound: string | null = null;
  private returnDoor: string | null = null;
  readonly openingDoor = signal<string | null>(null);
  private drag: { pointerId: number; source: number; target: number; startX: number; startY: number; active: boolean; element: HTMLElement } | null = null;
  private matchObserver: ResizeObserver | null = null;
  private matchFrame = 0;

  readonly demoSets = [...DEMO_QUESTION_SETS.filter(set => set.mode === 'game'), ...EXPEDITIONS];
  readonly sets = signal<QuestionSet[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  private readonly requestedId = computed(() => this.params().get('vong'));
  private readonly requestedDemo = computed(() => this.params().get('mau') === '1');
  private readonly requestedRound = computed(() => {
    const id = this.requestedId();
    if (!id) return null;
    return (this.requestedDemo() ? this.demoSets : this.sets()).find(set => set.id === id && set.questions.length > 0) ?? null;
  });
  readonly roundUnavailable = computed(() => !!this.requestedId() && !this.requestedRound() && (this.requestedDemo() || (!this.loading() && !this.error())));

  readonly activeSet = signal<QuestionSet | null>(null);
  readonly rounds = signal<LearningQuestion[]>([]);
  readonly index = signal(0);
  readonly score = signal(0);
  readonly checked = signal(false);
  readonly correct = signal(false);
  readonly finished = signal(false);
  readonly displayOptions = signal<string[]>([]);
  readonly choiceText = choiceText;
  readonly ordered = signal<string[]>([]);
  readonly orderStatus = signal('');
  readonly useFillSlots = typeof Intl.Segmenter === 'function';
  readonly matchChoices = signal<MatchChoice[]>([]);
  readonly matches = signal<(number | null)[]>([]);
  readonly selectedLeft = signal<number | null>(null);
  readonly selected = signal<string[]>([]);
  readonly filled = signal('');
  readonly dragging = signal<number | null>(null);
  readonly dropTarget = signal<number | null>(null);
  readonly dragOffset = signal({ x: 0, y: 0 });
  readonly matchLines = signal<MatchLine[]>([]);
  readonly fillSlots = computed<FillSlot[]>(() => {
    const typed = this.filled().normalize('NFC');
    const normalized = typed.trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi');
    const answers = this.question()?.answers ?? [];
    const answer = (answers.find(value => value.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi') === normalized) ?? answers[0] ?? '').normalize('NFC');
    const model = this.graphemes(answer);
    const entered = this.graphemes(typed);
    const length = Math.max(model.length, entered.length);
    return Array.from({ length }, (_, key) => ({
      key, text: entered[key] && entered[key] !== ' ' ? entered[key] : '_',
      space: (model[key] === ' ' && !entered[key]) || entered[key] === ' ',
    }));
  });
  readonly question = computed(() => this.rounds()[this.index()] ?? null);
  readonly mechanic = computed(() => expedition(this.question()));
  readonly turns = signal(0);
  readonly recalling = signal(false);
  readonly heading = computed(() => HEADINGS[((this.turns() % 4) + 4) % 4]);
  readonly progress = computed(() => this.rounds().length ? Math.round((this.index() / this.rounds().length) * 100) : 0);
  readonly ready = computed(() => {
    const question = this.question();
    if (!question) return false;
    if (this.mechanic() === 'memory') return this.recalling() && this.selected().length === question.answers.length;
    switch (question.type) {
      case 'single': case 'multiple': case 'yesno': return this.selected().length > 0;
      case 'order': return this.ordered().length > 0;
      case 'match': return this.matches().length === question.options.length && this.matches().every(id => id !== null);
      case 'fill': return !!this.filled().trim();
      default: return false;
    }
  });

  constructor() {
    void this.load();
    this.destroyRef.onDestroy(() => {
      this.clearInteractions();
      if (this.doorwayTimer !== null) clearTimeout(this.doorwayTimer);
    });
    effect(() => {
      const id = this.requestedId();
      const demo = this.requestedDemo();
      const round = this.requestedRound();
      const unavailable = this.roundUnavailable();
      untracked(() => {
        if (!round) {
          if (this.routeRound) this.resetCatalog();
          if (id && unavailable) this.focusAfterRender('#game-catalog-title');
          return;
        }
        const key = this.doorKey(round, demo);
        if (this.routeRound === key) return;
        this.routeRound = key;
        this.returnDoor = key;
        this.start(round);
      });
    });
  }

  doorKey(set: QuestionSet, demo: boolean): string { return (demo ? 'mau:' : 'lop:') + set.id; }
  doorColor(index: number): string { return ['door-green', 'door-clay', 'door-ink'][index % 3]; }
  doorSymbol(set: QuestionSet): 'quiz' | 'puzzle' | 'pin' | 'compass' | 'memory' {
    const game = expedition(set.questions[0]);
    if (game && set.questions.every(q => expedition(q) === game)) return game;
    if (set.questions.some(q => q.type === 'match' || q.type === 'order') && set.questions.every(q => q.type === 'match' || q.type === 'order')) return 'puzzle';
    const title = set.title.toLocaleLowerCase('vi');
    if (title.includes('địa danh') || title.includes('bản đồ')) return 'pin';
    return 'quiz';
  }

  openDoor(set: QuestionSet, demo = false): void {
    if (!set.questions.length || this.openingDoor()) return;
    const key = this.doorKey(set, demo);
    this.openingDoor.set(key);
    const go = () => {
      this.doorwayTimer = null;
      if (this.destroyRef.destroyed || this.openingDoor() !== key) return;
      void this.router.navigate([], {
        relativeTo: this.route, queryParams: { vong: set.id, mau: demo ? '1' : null }, queryParamsHandling: 'merge',
      }).catch(() => false).then(navigated => {
        if (!this.destroyRef.destroyed && this.openingDoor() === key) {
          this.openingDoor.set(null);
          if (!navigated) this.restoreDoorFocus(key);
        }
      });
    };
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) go();
    else this.doorwayTimer = setTimeout(go, 420);
  }

  private graphemes(value: string): string[] {
    return [...new Intl.Segmenter('vi', { granularity: 'grapheme' }).segment(value)].map(part => part.segment);
  }

  private clearInteractions(): void {
    this.cancelDrag();
    this.matchObserver?.disconnect();
    this.matchObserver = null;
    cancelAnimationFrame(this.matchFrame);
    window.removeEventListener('scroll', this.queueMatchLines, true);
    window.removeEventListener('resize', this.queueMatchLines);
    this.matchLines.set([]);
  }

  async load(): Promise<void> {
    const request = ++this.loadId;
    this.loading.set(true);
    this.error.set(false);
    try {
      const sets = await this.library.list('game');
      if (request === this.loadId && !this.destroyRef.destroyed) this.sets.set(sets);
    } catch {
      if (request === this.loadId && !this.destroyRef.destroyed) this.error.set(true);
    } finally {
      if (request === this.loadId && !this.destroyRef.destroyed) this.loading.set(false);
    }
  }

  start(set: QuestionSet): void {
    this.activeSet.set(set);
    this.rounds.set(shuffled(set.questions));
    this.index.set(0);
    this.score.set(0);
    this.finished.set(false);
    this.prepareQuestion();
    this.focusAfterRender('#question-title');
  }

  backToCatalog(): void {
    if (this.requestedId()) {
      const hadRound = !!this.routeRound;
      void this.router.navigate([], {
        relativeTo: this.route, queryParams: { vong: null, mau: null }, queryParamsHandling: 'merge', replaceUrl: true,
      }).catch(() => false).then(navigated => {
        if (navigated && !hadRound && !this.destroyRef.destroyed) this.focusAfterRender('#game-catalog-title');
      });
      return;
    }
    this.resetCatalog();
  }

  private resetCatalog(): void {
    this.routeRound = null;
    this.openingDoor.set(null);
    if (this.doorwayTimer !== null) clearTimeout(this.doorwayTimer);
    this.doorwayTimer = null;
    this.clearInteractions();
    this.activeSet.set(null);
    this.rounds.set([]);
    this.finished.set(false);
    this.checked.set(false);
    if (this.returnDoor) this.restoreDoorFocus(this.returnDoor);
    else this.focusAfterRender('#game-catalog-title');
  }

  private restoreDoorFocus(key: string): void {
    runInInjectionContext(this.injector, () => afterNextRender(() => {
      const host = this.host.nativeElement as HTMLElement;
      const source = [...host.querySelectorAll<HTMLButtonElement>('[data-game-door]')]
        .find(door => door.dataset['gameDoor'] === key && !door.disabled)
        ?? host.querySelector<HTMLElement>('#game-catalog-title');
      source?.focus({ preventScroll: true });
      source?.scrollIntoView?.({ behavior: 'auto', block: 'nearest' });
    }));
  }

  private prepareQuestion(): void {
    this.clearInteractions();
    const question = this.question();
    this.checked.set(false);
    this.correct.set(false);
    this.selected.set([]);
    this.filled.set('');
    this.recalling.set(false);
    this.turns.set(Math.max(0, HEADINGS.indexOf(question?.context ?? '')));
    this.selectedLeft.set(null);
    this.matches.set(question?.options.map(() => null) ?? []);
    this.displayOptions.set(shuffled(question?.options ?? []));
    this.orderStatus.set('');
    this.ordered.set(shuffled(question?.options ?? []));
    this.matchChoices.set(shuffled((question?.answers ?? []).map((text, id) => ({ id, text }))));
    if (question?.type === 'match') this.focusAfterRender('.match-grid', false, () => this.observeMatches());
  }

  rotate(delta: -1 | 1): void {
    if (this.checked() || this.mechanic() !== 'compass') return;
    this.turns.update(t => t + delta);
    this.choose(this.heading());
  }

  turnKey(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    if (!event.repeat) this.rotate(event.key === 'ArrowLeft' ? -1 : 1);
  }

  toggleRecall(): void {
    if (this.checked() || this.mechanic() !== 'memory') return;
    this.selected.set([]);
    this.recalling.update(value => !value);
    this.focusAfterRender(this.recalling() ? '.pack-grid button' : '.pack-study', false);
  }

  choose(value: string): void {
    if (this.checked()) return;
    const question = this.question();
    if (question?.type === 'multiple') {
      if (this.mechanic() === 'memory' && (!this.recalling() ||
          (!this.isSelected(value) && this.selected().length >= question.answers.length))) return;
      this.selected.update(values => values.includes(value) ? values.filter(item => item !== value) : [...values, value]);
    } else {
      this.selected.set([value]);
    }
  }

  isSelected(value: string): boolean { return this.selected().includes(value); }

  moveItem(from: number, to: number): void {
    const items = this.ordered();
    if (this.checked() || from < 0 || from >= items.length || to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    this.ordered.set(next);
    this.orderStatus.set(`${items[from]}: vị trí ${to + 1}/${items.length}.`);
  }

  stepItem(index: number, delta: -1 | 1): void {
    const target = index + delta;
    if (this.checked() || this.drag || target < 0 || target >= this.ordered().length) return;
    this.moveItem(index, target);
    // The destination button may be disabled at an edge. Follow the row instead.
    runInInjectionContext(this.injector, () => afterNextRender(() => {
      const row = this.host.nativeElement.querySelector(`[data-order-index="${target}"]`);
      row?.focus({ preventScroll: true });
      row?.scrollIntoView({ block: 'nearest' });
    }));
  }

  orderPointerDown(event: PointerEvent, index: number): void {
    if (this.checked() || event.button !== 0) return;
    const element = event.currentTarget as HTMLElement;
    this.drag = { pointerId: event.pointerId, source: index, target: index, startX: event.clientX, startY: event.clientY, active: false, element };
    element.setPointerCapture(event.pointerId);
  }

  private insideOrderList(element: HTMLElement, event: PointerEvent): boolean {
    // The translated card follows the pointer outside the list and can hit itself.
    const bounds = element.closest('.order-list')?.getBoundingClientRect();
    return !!bounds && event.clientX >= bounds.left && event.clientX < bounds.right
      && event.clientY >= bounds.top && event.clientY < bounds.bottom;
  }

  orderPointerMove(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (!drag.active && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 5) return;
    drag.active = true;
    this.dragging.set(drag.source);
    this.dragOffset.set({ x: event.clientX - drag.startX, y: event.clientY - drag.startY });
    if (!this.insideOrderList(drag.element, event)) {
      this.dropTarget.set(null);
      event.preventDefault();
      return;
    }
    const row = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-order-index]');
    let target = row ? Number(row.dataset['orderIndex']) : null;
    if (target === drag.source) {
      const list = drag.element.closest('.order-list');
      const candidates = [...(list?.querySelectorAll<HTMLElement>('[data-order-index]') ?? [])];
      target = candidates.reduce<number | null>((closest, candidate) => {
        const index = Number(candidate.dataset['orderIndex']);
        const bounds = candidate.getBoundingClientRect();
        const center = bounds.top + bounds.height / 2 - (index === drag.source ? this.dragOffset().y : 0);
        if (closest === null) return index;
        const prior = candidates[closest].getBoundingClientRect();
        const priorCenter = prior.top + prior.height / 2 - (closest === drag.source ? this.dragOffset().y : 0);
        return Math.abs(event.clientY - center) < Math.abs(event.clientY - priorCenter) ? index : closest;
      }, null);
    }
    if (target !== null && Number.isInteger(target)) drag.target = target;
    this.dropTarget.set(target);
    event.preventDefault();
  }

  orderPointerUp(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (drag.active && this.dropTarget() !== null && this.insideOrderList(drag.element, event)) {
      this.moveItem(drag.source, drag.target);
    }
    this.cancelDrag();
  }

  cancelDrag(): void {
    const drag = this.drag;
    this.drag = null;
    if (drag?.element.hasPointerCapture(drag.pointerId)) drag.element.releasePointerCapture(drag.pointerId);
    this.dragging.set(null);
    this.dropTarget.set(null);
    this.dragOffset.set({ x: 0, y: 0 });
  }

  orderKeydown(event: KeyboardEvent, index: number): void {
    if (event.currentTarget !== event.target || this.checked() || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    event.preventDefault();
    this.stepItem(index, event.key === 'ArrowUp' ? -1 : 1);
  }

  chooseLeft(index: number): void {
    if (this.checked()) return;
    if (this.matches()[index] !== null) {
      this.matches.update(items => items.map((id, position) => position === index ? null : id));
      this.selectedLeft.set(null);
    } else {
      this.selectedLeft.set(this.selectedLeft() === index ? null : index);
    }
    this.queueMatchLines();
  }

  chooseRight(id: number): void {
    const left = this.selectedLeft();
    if (this.checked()) return;
    if (left === null) {
      this.matches.update(items => items.map(assigned => assigned === id ? null : assigned));
      this.queueMatchLines();
      return;
    }
    this.matches.update(items => items.map((assigned, index) => index === left ? (assigned === id ? null : id) : assigned === id ? null : assigned));
    this.selectedLeft.set(null);
    this.queueMatchLines();
  }

  private observeMatches(): void {
    const grid = (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>('.match-grid');
    if (!grid) return;
    this.matchObserver = new ResizeObserver(this.queueMatchLines);
    this.matchObserver.observe(grid);
    grid.querySelectorAll('.match-card').forEach(card => this.matchObserver?.observe(card));
    window.addEventListener('scroll', this.queueMatchLines, true);
    window.addEventListener('resize', this.queueMatchLines);
    this.queueMatchLines();
  }

  private readonly queueMatchLines = (): void => {
    cancelAnimationFrame(this.matchFrame);
    this.matchFrame = requestAnimationFrame(() => this.measureMatchLines());
  };

  private measureMatchLines(): void {
    const grid = (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>('.match-grid');
    if (!grid) return;
    const bounds = grid.getBoundingClientRect();
    const lines: MatchLine[] = [];
    this.matches().forEach((id, left) => {
      if (id === null) return;
      const a = grid.querySelector<HTMLElement>(`[data-match-left="${left}"]`);
      const b = grid.querySelector<HTMLElement>(`[data-match-right="${id}"]`);
      if (!a || !b) return;
      const start = a.getBoundingClientRect();
      const end = b.getBoundingClientRect();
      const x1 = start.right - bounds.left;
      const x2 = end.left - bounds.left;
      const y1 = start.top + start.height / 2 - bounds.top;
      const y2 = end.top + end.height / 2 - bounds.top;
      const bend = Math.max(8, (x2 - x1) * .45);
      lines.push({ left, right: id, path: `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}` });
    });
    this.matchLines.set(lines);
  }

  matchText(index: number): string {
    const id = this.matches()[index];
    return this.matchChoices().find(choice => choice.id === id)?.text ?? 'Chọn một thẻ bên phải';
  }

  rightAssigned(id: number): boolean { return this.matches().includes(id); }

  check(): void {
    const question = this.question();
    if (!question || this.checked() || !this.ready()) return;
    const response: GameResponse = {
      selected: this.selected(), ordered: this.ordered(),
      matched: this.matches().map(id => this.matchChoices().find(choice => choice.id === id)?.text ?? ''),
      filled: this.filled(),
    };
    const correct = isGameAnswerCorrect(question, response);
    this.correct.set(correct);
    this.checked.set(true);
    if (correct) this.score.update(points => points + 10);
    // Checking replaces the previous action. Keep keyboard users in the round.
    this.focusAfterRender('.question-panel .action', false);
  }

  next(): void {
    if (!this.checked()) return;
    if (this.index() + 1 >= this.rounds().length) {
      this.clearInteractions();
      this.finished.set(true);
      this.focusAfterRender('.result h1');
      return;
    }
    this.index.update(index => index + 1);
    this.prepareQuestion();
    this.focusAfterRender('#question-title');
  }

  private focusAfterRender(selector: string, scroll = true, callback?: () => void): void {
    runInInjectionContext(this.injector, () => afterNextRender(() => {
      const heading = (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>(selector);
      if (scroll) {
        heading?.focus({ preventScroll: true });
        heading?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      } else if (!callback) heading?.focus({ preventScroll: true });
      callback?.();
    }));
  }

  answerText(question: LearningQuestion): string {
    return question.type === 'yesno'
      ? question.answers[0] === 'true' ? 'Đúng' : 'Sai'
      : question.type === 'match' ? question.options.map((left, index) => `${left} → ${question.answers[index]}`).join(' · ')
      : question.answers.join(question.type === 'order' ? ' → ' : ', ');
  }
}
