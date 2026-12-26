import { choiceText } from '../../../../shared/data-access/choice-label';
import { NgTemplateOutlet } from '@angular/common';
import { RegionDiscovery } from '../../../../shared/data-access/region-discovery';
import { matchesSubject, setSubjectLabel, subjectOptions, subjectValue } from '../../../../core/firebase/question-subjects';
import { CurriculumFilter } from '../../../../shared/components/curriculum-filter/curriculum-filter';
import { matchesCurriculum } from '../../../../core/firebase/question-curriculum';
import { Component, ElementRef, Injector, OnInit, afterNextRender, computed, effect, inject, runInInjectionContext, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { QuestionLibraryService } from '../../../../core/firebase/question-library.service';
import type { LearningQuestion, QuestionSet } from '../../../../core/firebase/question.models';
import { DEMO_QUESTION_SETS } from '../../data/demo-question-sets';
import { questionSetPhoto } from './question-set-photos';
import { VietnameseExamComponent, createVietnameseAttempt, type VietnameseAttempt } from '../../vietnamese/vietnamese-exam';
import { PRACTICE_CATALOG, getPracticeExam } from '../../vietnamese/vietnamese-exams';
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
  imports: [RouterLink, CurriculumFilter, NgTemplateOutlet, VietnameseExamComponent],
  templateUrl: './questions-page.html',
  styleUrls: ['./questions-page.scss', './questions-results.scss', './questions-thumbnails.scss', './questions-timeline.scss','./questions-reader-workspace.scss'],
})
export class QuestionsPage implements OnInit {
  readonly regionFilter = new RegionDiscovery();
  readonly subject = signal('');
  readonly grade = signal('');
  readonly chapter = signal('');
  readonly topic = signal('');
  readonly sortOrder = signal('title-asc');
  private readonly titleComparer = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });
  readonly catalogSets = computed(() => [...this.sets(), ...PRACTICE_CATALOG]);
  readonly getPracticeExam = getPracticeExam;
  readonly subjectQuestions = computed(() => [...this.catalogSets(), this.demo].flatMap(set => set.questions));
  readonly curriculumQuestions = computed(() => this.subjectQuestions().filter(question => !this.subject() || subjectValue(question) === this.subject()));
  readonly setSubjectLabel = setSubjectLabel;
  readonly filteredSets = computed(() => this.catalogSets()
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
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly vietnameseAttempts = new Map<string, VietnameseAttempt>();
  vietAttempt(id:string):VietnameseAttempt {
    let attempt=this.vietnameseAttempts.get(id);
    if (!attempt) { attempt=createVietnameseAttempt(); this.vietnameseAttempts.set(id,attempt); }
    return attempt;
  }
  private readonly library = inject(QuestionLibraryService);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);
  readonly demo = DEMO_QUESTION_SETS.find((set) => set.mode === 'questions')!;
  readonly sets = signal<QuestionSet[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  private readonly pickedSet = signal<string | null>(null);
  private readonly attempt = signal<ReviewAttempt | null>(null);
  readonly availableSubjects = computed(() => subjectOptions(this.catalogSets().flatMap(set => set.questions)));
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
  readonly timelineYears = computed(() => {
    const q = this.question();
    if (q?.type !== 'single' || q.topic?.normalize('NFC').trim().toLocaleLowerCase('vi') !== 'trục thời gian' ||
        q.options.length !== 4 || !q.options.every(year => /^[1-9][0-9]{3}$/.test(year))) return null;
    return [...q.options].sort();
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
      unanswered: questions.filter(question => !this.answered(question)).length,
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
    if(this.activeSet() && getPracticeExam(this.activeSet()!.id)) this.setExamLink(null);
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

  ngOnInit(): void {
    const examId=this.route.snapshot.queryParamMap.get('exam');
    const examSet=PRACTICE_CATALOG.find(set=>set.id===examId);
    if(examSet) {
      this.subject.set(subjectValue(examSet.questions[0]));
      this.pickedSet.set(examSet.id);
      this.attempt.set(this.freshAttempt(examSet.id));
    }
    void this.load(); void this.regionFilter.catalog.load();
  }

  private setExamLink(id:string|null):void {
    void this.router.navigate([], {relativeTo:this.route, queryParams:{exam:id},queryParamsHandling:'merge',replaceUrl:true});
  }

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
    if(getPracticeExam(set.id)) this.setExamLink(set.id);
    this.pickedSet.set(set.id);
    this.attempt.set(this.freshAttempt(set.id));
    this.focusAfterRender('#active-set-title');
  }

  close(): void {
    const id = this.activeSet()?.id;
    if(id && getPracticeExam(id)) this.setExamLink(null);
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
    if (this.submitted() || question.id !== this.question()?.id || !this.answered(question) || this.feedbackVisible()) return;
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

  // Radio changes are graded immediately. Let keyboard users reach any choice before committing.
  navigateOptions(event: KeyboardEvent): void {
    const radio = event.target;
    if (!(radio instanceof HTMLInputElement) || radio.type !== 'radio' || radio.disabled ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) radio.click();
      return;
    }
    const step = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1
      : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 0;
    if (!step || !(event.currentTarget instanceof HTMLElement)) return;
    const radios = Array.from(event.currentTarget.querySelectorAll<HTMLInputElement>('input[type="radio"]:enabled'));
    const index = radios.indexOf(radio);
    if (index < 0) return;
    event.preventDefault();
    radios[(index + step + radios.length) % radios.length].focus();
  }

  choose(question: LearningQuestion, option: string): void {
    if (this.submitted() || this.currentAttempt()?.checked.includes(question.id)) return;
    const value = question.type === 'yesno' ? (option === 'Đúng' ? 'true' : 'false') : option;
    const current = this.selection()[question.id] ?? [];
    const next = question.type === 'multiple'
      ? current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
      : [value];
    this.editAttempt(attempt => ({ ...attempt, selection: { ...attempt.selection, [question.id]: next } }));
    if ((question.type === 'single' && !this.timelineYears()) || question.type === 'yesno') this.check(question);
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

  readonly coordinates = ['A1', 'B1', 'C1', 'A2', 'B2', 'C2', 'A3', 'B3', 'C3'];

  answered(question: LearningQuestion): boolean {
    const chosen = this.selection()[question.id] ?? [];
    return question.type === 'group'
      ? chosen.length === question.answers.length && chosen.every(Boolean)
      : !!chosen.length;
  }

  classify(question: LearningQuestion, item: number, label: string): void {
    if (question.type !== 'group' || question !== this.question() || this.feedbackVisible() ||
        item < 0 || item >= question.answers.length || !question.options.slice(0, 2).includes(label)) return;
    const current = this.selection()[question.id] ?? [];
    const next = question.answers.map((_, index) => index === item ? label : current[index] ?? '');
    this.editAttempt(attempt => ({ ...attempt, selection: { ...attempt.selection, [question.id]: next } }));
  }

  moveOnMap(event: KeyboardEvent, cell: number): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const next = event.key === 'ArrowDown' ? cell + 3 : event.key === 'ArrowUp' ? cell - 3
      : event.key === 'ArrowLeft' && cell % 3 ? cell - 1
      : event.key === 'ArrowRight' && cell % 3 !== 2 ? cell + 1 : cell;
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const host: HTMLElement = this.host.nativeElement;
    host.querySelectorAll<HTMLButtonElement>('.mini-map button')[next]?.focus();
  }

  isCorrect(question: LearningQuestion): boolean {
    if (question.type === 'essay') return false;
    const chosen = this.selection()[question.id] ?? [];
    return chosen.length === question.answers.length && chosen.every((answer, i) =>
      question.type === 'group' ? answer === question.answers[i] : question.answers.includes(answer));
  }

  readonly choiceText = choiceText;

  correctAnswer(question: LearningQuestion): string {
    if (question.type === 'grid') return this.coordinates[question.options.indexOf(question.answers[0])] + ' · ' + question.answers[0];
    if (question.type === 'yesno') return question.answers[0] === 'true' ? 'Đúng' : 'Sai';
    return question.answers.map(answer => question.type === 'single' || question.type === 'multiple' ? choiceText(answer, question.options) : answer).join(', ');
  }
}
