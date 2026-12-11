import { NgTemplateOutlet } from '@angular/common';
import { RegionDiscovery } from '../../../../shared/data-access/region-discovery';
import { matchesSubject, setSubjectLabel, subjectOptions, subjectValue } from '../../../../core/firebase/question-subjects';
import { CurriculumFilter } from '../../../../shared/components/curriculum-filter/curriculum-filter';
import { matchesCurriculum } from '../../../../core/firebase/question-curriculum';
import { Component, ElementRef, Injector, OnInit, afterNextRender, computed, effect, inject, runInInjectionContext, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuestionLibraryService } from '../../../../core/firebase/question-library.service';
import type { LearningQuestion, QuestionSet } from '../../../../core/firebase/question.models';
import { DEMO_QUESTION_SETS } from '../../data/demo-question-sets';
import { questionSetPhoto } from './question-set-photos';
import type { PlacePhotoEntry } from '../../../map/data/place-photos';

interface ReviewAttempt {
  setId: string;
  index: number;
  selection: Record<string, string[]>;
  checked: string[];
  submitted: boolean;
}

@Component({
  selector: 'app-questions-page',
  imports: [RouterLink, CurriculumFilter, NgTemplateOutlet],
  templateUrl: './questions-page.html',
  styleUrls: ['./questions-page.scss', './questions-results.scss', './questions-thumbnails.scss'],
})
export class QuestionsPage implements OnInit {
  readonly regionFilter = new RegionDiscovery();
  readonly subject = signal('');
  readonly grade = signal('');
  readonly chapter = signal('');
  readonly topic = signal('');
  readonly sortOrder = signal('title-asc');
  private readonly titleComparer = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });
  readonly subjectQuestions = computed(() => [...this.sets(), this.demo].flatMap(set => set.questions));
  readonly curriculumQuestions = computed(() => this.subjectQuestions().filter(question => !this.subject() || subjectValue(question) === this.subject()));
  readonly setSubjectLabel = setSubjectLabel;
  readonly filteredSets = computed(() => this.sets()
    .filter(set => this.matchesFilters(set) && this.regionFilter.matches(set, `${set.title} ${set.questions.map(question => question.prompt).join(' ')}`))
    .sort((a, b) => {
      const titleOrder = this.titleComparer.compare(a.title, b.title) || a.id.localeCompare(b.id);
      switch (this.sortOrder()) {
        case 'title-desc': return -titleOrder;
        case 'newest': return b.createdAt - a.createdAt || titleOrder;
        case 'oldest': return a.createdAt - b.createdAt || titleOrder;
        default: return titleOrder;
      }
    }));
  readonly listRows = computed(() => this.filteredSets().map(set => {
    const subject = setSubjectLabel(set);
    return { set, subject, glyph: this.subjectIcon(subject), photo: questionSetPhoto(set.title) };
  }));
  readonly imageCredits = computed(() => {
    const credits = new Map<string, PlacePhotoEntry>();
    for (const { photo } of this.listRows()) if (photo) credits.set(photo.sourceUrl, photo);
    return [...credits.values()];
  });
  readonly showDemo = computed(() => this.matchesFilters(this.demo) && this.regionFilter.matches(this.demo, this.demo.title));
  private readonly library = inject(QuestionLibraryService);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);
  readonly demo = DEMO_QUESTION_SETS.find((set) => set.mode === 'questions')!;
  readonly sets = signal<QuestionSet[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  private readonly pickedSet = signal<string | null>(null);
  private readonly attempt = signal<ReviewAttempt | null>(null);
  readonly availableSubjects = computed(() => subjectOptions(this.sets().flatMap(set => set.questions)));
  readonly activeSubjectLabel = computed(() => this.availableSubjects().find(item => item.value === this.subject())?.label ?? 'Tất cả chủ đề');
  readonly activeSet = computed(() => {
    const picked = this.pickedSet();
    if (picked === this.demo.id && this.showDemo()) return this.demo;
    return picked === null ? null : this.filteredSets().find(set => set.id === picked) ?? null;
  });
  private readonly currentAttempt = computed(() => {
    const attempt = this.attempt();
    return attempt && attempt.setId === this.activeSet()?.id ? attempt : null;
  });
  readonly index = computed(() => Math.max(0, Math.min(this.currentAttempt()?.index ?? 0, (this.activeSet()?.questions.length ?? 1) - 1)));
  readonly selection = computed(() => this.currentAttempt()?.selection ?? {});
  readonly submitted = computed(() => this.currentAttempt()?.submitted ?? false);
  readonly question = computed(() => this.activeSet()?.questions[this.index()]);
  readonly selectionLength = computed(() => {
    const q = this.question();
    return q ? (this.selection()[q.id]?.length ?? 0) : 0;
  });
  readonly feedbackVisible = computed(() => {
    const q = this.question();
    return !!q && (this.submitted() || !!this.currentAttempt()?.checked.includes(q.id));
  });
  readonly score = computed(() => {
    const all = this.activeSet()?.questions ?? [];
    const questions = all.filter(question => question.type !== 'essay');
    return {
      correct: questions.filter((question) => this.isCorrect(question)).length,
      unanswered: questions.filter((question) => !(this.selection()[question.id]?.length)).length,
      total: questions.length,
      essays: all.filter(question => question.type === 'essay').length,
    };
  });

  constructor() {
    effect(() => {
      const attempt = this.attempt();
      if (attempt && attempt.setId !== this.activeSet()?.id) this.attempt.set(null);
    });
  }

  subjectIcon(label: string): string {
    const key = label.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd');
    if (key.includes('lich su')) return 'history';
    if (key.includes('dia li') || key.includes('dia ly') || key.includes('tu nhien')) return 'geography';
    if (key.includes('van hoa') || key.includes('mi thuat') || key.includes('my thuat')) return 'culture';
    return 'book';
  }

  changeSubject(value: string): void {
    this.pickedSet.set(null);
    this.attempt.set(null);
    if (value === this.subject()) return;
    this.subject.set(value);
    this.grade.set(''); this.chapter.set(''); this.topic.set('');
  }

  changeSort(value: string): void {
    if (['title-asc', 'title-desc', 'newest', 'oldest'].includes(value)) this.sortOrder.set(value);
  }

  private matchesFilters(set: QuestionSet): boolean {
    return matchesSubject(set, this.subject()) && set.questions.some(question =>
      (!this.subject() || subjectValue(question) === this.subject()) &&
      matchesCurriculum(question, this.grade(), this.chapter(), this.topic()));
  }

  writeEssay(question: LearningQuestion, value: string): void {
    if (question.type !== 'essay' || this.submitted()) return;
    this.editAttempt(attempt => ({ ...attempt, selection: { ...attempt.selection, [question.id]: value ? [value.slice(0, 10000)] : [] } }));
  }

  ngOnInit(): void { void this.load(); void this.regionFilter.catalog.load(); }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      this.sets.set(await this.library.list('questions'));
    } catch {
      this.error.set('Chưa tải được danh sách bài tập. Em có thể thử lại sau.');
    } finally {
      this.loading.set(false);
    }
  }

  open(set: QuestionSet): void {
    this.pickedSet.set(set.id);
    this.attempt.set(this.freshAttempt(set.id));
    this.focusAfterRender('#active-set-title');
  }

  close(): void {
    const id = this.activeSet()?.id;
    this.pickedSet.set(null);
    this.attempt.set(null);
    if (id === this.demo.id) this.focusAfterRender('.demo-button');
    else this.focusAfterRender('#review-catalog-title', id);
  }

  private freshAttempt(setId: string): ReviewAttempt {
    return { setId, index: 0, selection: {}, checked: [], submitted: false };
  }

  private editAttempt(transform: (attempt: ReviewAttempt) => ReviewAttempt): void {
    const set = this.activeSet();
    if (!set) return;
    this.attempt.set(transform(this.currentAttempt() ?? this.freshAttempt(set.id)));
  }

  navigate(delta: number): void {
    const target = this.index() + delta;
    if (target < 0 || target >= (this.activeSet()?.questions.length ?? 0)) return;
    this.editAttempt(attempt => ({ ...attempt, index: target }));
    this.focusAfterRender('#review-prompt');
  }

  check(question: LearningQuestion): void {
    if (this.submitted() || question.id !== this.question()?.id || !this.selectionLength() || this.feedbackVisible()) return;
    this.editAttempt(attempt => ({ ...attempt, checked: [...attempt.checked, question.id] }));
    this.focusAfterRender('#review-feedback');
  }

  private focusAfterRender(selector: string, rowId?: string): void {
    runInInjectionContext(this.injector, () => afterNextRender(() => {
      const element: HTMLElement = this.host.nativeElement;
      const row = rowId ? Array.from(element.querySelectorAll<HTMLButtonElement>('.set-row'))
        .find(item => item.dataset['setId'] === rowId) : undefined;
      (row ?? element.querySelector<HTMLElement>(selector))?.focus();
    }));
  }

  choose(question: LearningQuestion, option: string): void {
    if (this.submitted() || this.currentAttempt()?.checked.includes(question.id)) return;
    const value = question.type === 'yesno' ? (option === 'Đúng' ? 'true' : 'false') : option;
    const current = this.selection()[question.id] ?? [];
    const next = question.type === 'multiple'
      ? current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
      : [value];
    this.editAttempt(attempt => ({ ...attempt, selection: { ...attempt.selection, [question.id]: next } }));
    if (question.type === 'single' || question.type === 'yesno') this.check(question);
  }

  selected(question: LearningQuestion, option: string): boolean {
    const value = question.type === 'yesno' ? (option === 'Đúng' ? 'true' : 'false') : option;
    return (this.selection()[question.id] ?? []).includes(value);
  }

  correctOption(question: LearningQuestion, option: string): boolean {
    const value = question.type === 'yesno' ? (option === 'Đúng' ? 'true' : 'false') : option;
    return question.answers.includes(value);
  }

  submit(): void {
    if (this.submitted() || !this.activeSet()?.questions.length) return;
    this.editAttempt(attempt => ({ ...attempt, submitted: true }));
    this.focusAfterRender('#practice-result');
  }

  retry(): void {
    const set = this.activeSet();
    if (!set) return;
    this.attempt.set(this.freshAttempt(set.id));
    this.focusAfterRender('#active-set-title');
  }

  longOptions(question: LearningQuestion): boolean {
    return question.options.some((option) => option.length > 48 || option.split(/\s+/).some((word) => word.length > 24));
  }

  isCorrect(question: LearningQuestion): boolean {
    if (question.type === 'essay') return false;
    const chosen = this.selection()[question.id] ?? [];
    return chosen.length === question.answers.length &&
      chosen.every((answer) => question.answers.includes(answer));
  }

  correctAnswer(question: LearningQuestion): string {
    if (question.type === 'yesno') return question.answers[0] === 'true' ? 'Đúng' : 'Sai';
    return question.answers.join(', ');
  }
}
