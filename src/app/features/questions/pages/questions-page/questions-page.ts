import { Reveal } from '../../../../shared/directives/reveal';
import { CatalogCard } from '../../../../shared/components/catalog-card/catalog-card';
import { RegionDiscovery } from '../../../../shared/data-access/region-discovery';
import { RegionFilter } from '../../../../shared/components/region-filter/region-filter';
import { SubjectFilter } from '../../../../shared/components/subject-filter/subject-filter';
import { matchesSubject, setSubjectLabel, subjectValue } from '../../../../core/firebase/question-subjects';
import { CurriculumFilter } from '../../../../shared/components/curriculum-filter/curriculum-filter';
import { matchesCurriculum } from '../../../../core/firebase/question-curriculum';
import { Component, ElementRef, Injector, OnInit, afterNextRender, computed, inject, runInInjectionContext, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuestionLibraryService } from '../../../../core/firebase/question-library.service';
import { QUESTION_TYPE_LABELS, type LearningQuestion, type QuestionSet } from '../../../../core/firebase/question.models';
import { DEMO_QUESTION_SETS } from '../../data/demo-question-sets';

@Component({
  selector: 'app-questions-page',
  imports: [Reveal, CatalogCard, RouterLink, RegionFilter, SubjectFilter, CurriculumFilter],
  templateUrl: './questions-page.html',
  styleUrls: ['./questions-page.scss', './questions-results.scss', './questions-catalog.scss'],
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
  readonly showDemo = computed(() => this.matchesFilters(this.demo) && this.regionFilter.matches(this.demo, this.demo.title));
  private readonly library = inject(QuestionLibraryService);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);
  readonly labels = QUESTION_TYPE_LABELS;
  readonly demo = DEMO_QUESTION_SETS.find((set) => set.mode === 'questions')!;
  readonly sets = signal<QuestionSet[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly activeSet = signal<QuestionSet | null>(null);
  readonly selection = signal<Record<string, string[]>>({});
  readonly submitted = signal(false);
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

  changeSubject(value: string): void {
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
    this.selection.update(all => ({ ...all, [question.id]: value ? [value.slice(0, 10000)] : [] }));
  }

  ngOnInit(): void { void this.load(); }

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
    this.activeSet.set(set);
    this.selection.set({});
    this.submitted.set(false);
    this.focusAfterRender('#active-set-title');
  }

  close(): void {
    this.activeSet.set(null);
    this.focusAfterRender('#question-catalog-title');
  }

  private focusAfterRender(selector: string): void {
    runInInjectionContext(this.injector, () => afterNextRender(() => {
      (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>(selector)?.focus();
    }));
  }

  choose(question: LearningQuestion, option: string): void {
    if (this.submitted()) return;
    const value = question.type === 'yesno' ? (option === 'Đúng' ? 'true' : 'false') : option;
    const current = this.selection()[question.id] ?? [];
    const next = question.type === 'multiple'
      ? current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
      : [value];
    this.selection.update((all) => ({ ...all, [question.id]: next }));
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
    this.submitted.set(true);
    this.focusAfterRender('#practice-result');
  }

  retry(): void {
    this.selection.set({});
    this.submitted.set(false);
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
