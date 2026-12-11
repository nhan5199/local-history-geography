import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { QuestionLibraryService } from '../../../../core/firebase/question-library.service';
import type { LearningQuestion, QuestionSet } from '../../../../core/firebase/question.models';
import { QuestionsPage } from './questions-page';

const base: LearningQuestion = { id: 'q', type: 'single', prompt: 'Chọn A?', options: ['A', 'B'], answers: ['A'], explanation: 'Giải thích A.', subject: 'Địa lí' };
const makeSet = (id: string, title: string, createdAt: number, questions: LearningQuestion[] = [base]): QuestionSet =>
  ({ id, title, createdAt, createdBy: 'teacher', mode: 'questions', questions });

async function createPage(list: () => Promise<QuestionSet[]>, region = '') {
  const queryParamMap = convertToParamMap(region ? { region } : {});
  await TestBed.configureTestingModule({
    imports: [QuestionsPage],
    providers: [provideRouter([]), { provide: QuestionLibraryService, useValue: { list } },
      ...(region ? [{ provide: ActivatedRoute, useValue: { snapshot: { queryParamMap }, queryParamMap: of(queryParamMap) } }] : [])],
  }).compileComponents();
  const fixture = TestBed.createComponent(QuestionsPage);
  const refresh = async () => { fixture.detectChanges(); await fixture.whenStable(); fixture.detectChanges(); };
  await refresh();
  const page = fixture.nativeElement as HTMLElement;
  const click = async (selector: string) => { page.querySelector<HTMLButtonElement>(selector)!.click(); await refresh(); };
  const select = async (selector: string, value: string) => {
    const input = page.querySelector<HTMLSelectElement>(selector)!;
    input.value = value; input.dispatchEvent(new Event('change')); await refresh();
  };
  return { page, component: fixture.componentInstance, click, select, refresh };
}

describe('Sổ ôn tập', () => {
  it('opens the catalog initially, sorts the visible rows, and restores focus to the original row', async () => {
    const sets = [makeSet('ten', 'Bài 10', 10), makeSet('two', 'Bài 2', 30),
      makeSet('one', 'Bài 1', 20), makeSet('math', 'Toán', 40, [{ ...base, subject: 'Toán' }])];
    const { page, component, select, click, refresh } = await createPage(async () => sets);
    const titles = () => [...page.querySelectorAll('.set-list strong')].map(item => item.textContent!.trim());
    expect(titles()).toEqual(['Bài 1', 'Bài 2', 'Bài 10', 'Toán']);
    expect(component.activeSet()).toBeNull();
    expect(page.querySelector('.question-card')).toBeNull();
    component.changeSubject('subject:địa lí'); await refresh();
    for (const [value, expected] of [
      ['title-asc', ['Bài 1', 'Bài 2', 'Bài 10']],
      ['title-desc', ['Bài 10', 'Bài 2', 'Bài 1']],
      ['newest', ['Bài 2', 'Bài 1', 'Bài 10']],
      ['oldest', ['Bài 10', 'Bài 1', 'Bài 2']],
    ] as const) {
      await select('#question-sort', value);
      expect(titles()).toEqual(expected);
    }
    await click('.set-row[data-set-id="two"]');
    expect(component.activeSet()?.id).toBe('two');
    expect(document.activeElement).toBe(page.querySelector('#active-set-title'));
    await click('.back');
    expect(document.activeElement).toBe(page.querySelector('.set-row[data-set-id="two"]'));
    expect(component.subject()).toBe('subject:địa lí');
    expect(page.querySelector<HTMLSelectElement>('#question-sort')!.value).toBe('oldest');
    expect(titles()).toEqual(['Bài 10', 'Bài 1', 'Bài 2']);
    expect(sets.map(item => item.id)).toEqual(['ten', 'two', 'one', 'math']);
  });

  it('chooses subjects without entering the matching set, even when only one exists', async () => {
    const sets = [makeSet('geo', 'Địa lí', 10), makeSet('history', 'Lịch sử', 20, [{ ...base, prompt: 'Câu lịch sử?', subject: 'Lịch sử' }]),
      makeSet('legacy', 'Bài cũ', 30, [{ ...base, subject: undefined }])];
    const { page, component, refresh, click } = await createPage(async () => sets);
    const buttons = [...page.querySelectorAll<HTMLButtonElement>('.subject')];
    buttons.find(b => b.textContent?.includes('Lịch sử'))!.click(); await refresh();
    expect(page.querySelector('#review-prompt')).toBeNull();
    expect(buttons.find(b => b.textContent?.includes('Lịch sử'))!.getAttribute('aria-pressed')).toBe('true');
    expect(component.activeSet()).toBeNull();
    expect(page.querySelector('.set-row')?.getAttribute('data-set-id')).toBe('history');
    expect(page.querySelector('.demo-button')).toBeNull();
    await click('.set-row[data-set-id="history"]');
    expect(page.querySelector('#review-prompt')?.textContent).toBe('Câu lịch sử?');
    buttons.find(b => b.textContent?.includes('Lịch sử'))!.click(); await refresh();
    expect(page.querySelector('.question-card')).toBeNull();
    buttons.find(b => b.textContent?.includes('Chưa phân môn'))!.click(); await refresh();
    expect(page.querySelectorAll('.set-list li')).toHaveLength(1);
    expect(page.querySelector('.set-row')?.getAttribute('data-set-id')).toBe('legacy');
    buttons.find(b => b.textContent?.includes('Tất cả'))!.click(); await refresh();
    expect(component.activeSet()).toBeNull();
    expect(page.querySelectorAll('.set-list li')).toHaveLength(3);
  });

  it('keeps curriculum filters and resets dependent filters when changing subject', async () => {
    const q = { ...base, grade: '10', chapter: 'Chương 1', topic: 'Bài 1' };
    const { page, component, select, click, refresh } = await createPage(async () => [makeSet('geo', 'Địa lí Việt Nam', 10, [q])]);
    component.changeSubject('subject:địa lí'); await refresh();
    await select('app-curriculum-filter select:nth-of-type(1)', '10');
    await select('app-curriculum-filter label:nth-of-type(2) select', 'Chương 1');
    await select('app-curriculum-filter label:nth-of-type(3) select', 'Bài 1');
    await click('.set-row'); expect(component.activeSet()?.id).toBe('geo');
    await click('.back');
    expect([...page.querySelectorAll<HTMLSelectElement>('app-curriculum-filter select')].map(input => input.value))
      .toEqual(['10', 'Chương 1', 'Bài 1']);
    component.changeSubject(''); await refresh();
    expect(component.topic()).toBe('');
    expect(component.chapter()).toBe('');
    expect(component.grade()).toBe('');
  });

  it('renders a long list completely, without a search control or automatically opening a quiz', async () => {
    const sets = Array.from({ length: 40 }, (_, i) => makeSet('geo-' + i, 'Địa lí ' + (i + 1), i + 1));
    const { page, click } = await createPage(async () => sets);
    expect(page.querySelectorAll('.set-list li')).toHaveLength(40);
    expect(page.querySelector('.set-count')?.textContent).toContain('40 bộ');
    expect(page.querySelector('input[type="search"], #review-query, app-catalog-header')).toBeNull();
    expect(page.querySelector('.question-card')).toBeNull();
    await click('.set-row[data-set-id="geo-39"]');
    expect(page.querySelectorAll('.question-card')).toHaveLength(1);
    await click('.back');
    expect(page.querySelectorAll('.set-list li')).toHaveLength(40);
    expect(document.activeElement).toBe(page.querySelector('.set-row[data-set-id="geo-39"]'));
  });

  it('honors an existing region deep link without exposing a search box', async () => {
    const sets = [
      { ...makeSet('tri-an', 'Địa danh thứ nhất', 10), regionIds: ['tri-an'] },
      { ...makeSet('tan-binh', 'Địa danh thứ hai', 20), regionIds: ['tan-binh'] },
    ];
    const { page, component } = await createPage(async () => sets, 'tri-an');
    expect(component.regionFilter.value()).toBe('tri-an');
    expect(component.filteredSets().map(set => set.id)).toEqual(['tri-an']);
    expect(page.querySelectorAll('.set-row')).toHaveLength(1);
    expect(page.querySelector('input[type="search"]')).toBeNull();
  });

  it('uses lazy named-place thumbnails, deduplicates credits, and falls back to the subject illustration', async () => {
    const sets = [
      makeSet('water', 'Hồ và đập thủy điện Trị An', 10),
      makeSet('water-repeat', 'Chuyện quanh hồ Trị An', 20),
      makeSet('island', 'Đảo Ó trên hồ Trị An', 30),
      makeSet('wetland', 'Bàu Sấu, Vườn quốc gia Cát Tiên', 40),
      makeSet('theory', 'Ôn tập: Tỉ lệ bản đồ', 50, [{ ...base, prompt: 'Vườn quốc gia Cát Tiên nằm ở đâu?' }]),
    ];
    const { page } = await createPage(async () => sets);
    const image = (id: string) => page.querySelector<HTMLImageElement>('.set-row[data-set-id="' + id + '"] img');
    expect(image('water')?.getAttribute('src')).toBe('/scenery/tri-an.jpg');
    expect(image('water')?.getAttribute('alt')).toContain('Trị An');
    expect(image('water')?.getAttribute('loading')).toBe('lazy');
    expect(image('island')?.getAttribute('src')).toBe('/places/dao-o.webp');
    expect(image('wetland')?.getAttribute('src')).toBe('/places/bau-sau.webp');
    expect(image('theory')).toBeNull();
    const glyph = page.querySelector('.set-row[data-set-id="theory"] .subject-thumb');
    expect(glyph?.getAttribute('aria-label')).toContain('Địa lí');
    expect(glyph?.querySelector('svg')).not.toBeNull();
    expect(page.querySelectorAll('.set-attribution li')).toHaveLength(3);
    expect(page.querySelector('.set-attribution a[href^="https://commons.wikimedia.org/"]')).not.toBeNull();
    expect(page.querySelector('.set-attribution a[href^="https://creativecommons.org/"]')).not.toBeNull();
  });

  it('keeps samples opt-in if publication fails, and preserves the retry notice', async () => {
    const { page, click } = await createPage(async () => { throw new Error('offline'); });
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Chưa tải được');
    expect(page.querySelector('.question-card')).toBeNull();
    await click('.demo-button');
    expect(page.querySelectorAll('.question-card')).toHaveLength(1);
    expect(page.querySelector('.q-tag')?.textContent).toContain('Dữ liệu minh họa');
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Chưa tải được');
    expect(document.activeElement).toBe(page.querySelector('#active-set-title'));
  });

  it('checks single/yes-no immediately, waits for explicit multiple confirmation and preserves per-question state', async () => {
    const { page, click } = await createPage(async () => []);
    await click('.demo-button');
    await click('.option:nth-of-type(2) input');
    expect(page.querySelector('.feedback')?.textContent).toContain('Đáp án đúng: Sông Đồng Nai');
    expect(page.querySelector('.feedback')?.textContent).toContain('dòng sông quen thuộc');
    expect(page.querySelectorAll('.answer-wrong')).toHaveLength(1);
    expect(document.activeElement).toBe(page.querySelector('#review-feedback'));
    await click('.submit-next');
    expect(page.querySelector('.page-num')?.textContent).toBe('Câu 2 / 3');
    await click('.option:first-of-type input'); await click('.option:nth-of-type(2) input');
    expect(page.querySelectorAll('.answer-correct,.answer-wrong')).toHaveLength(0);
    await click('.check-answer');
    expect(page.querySelectorAll('.answer-correct')).toHaveLength(2);
    await click('.submit-next');
    await click('.option:first-of-type input');
    expect(page.querySelector('.feedback.correct')).not.toBeNull();
    await click('.prev-question');
    expect(page.querySelector('.feedback.correct')).not.toBeNull();
    expect(page.querySelectorAll('.question-card')).toHaveLength(1);
    await click('.submit-next'); await click('.submit');
    expect(page.querySelector('.result')?.textContent).toContain('2/3 câu');
    await click('.result .submit');
    expect(page.querySelector('.feedback,.result,input:checked,input:disabled')).toBeNull();
    expect(page.querySelector('.page-num')?.textContent).toBe('Câu 1 / 3');
  });

  it('counts skipped questions and does not grade essays', async () => {
    const essay: LearningQuestion = { id: 'essay', type: 'essay', prompt: 'Giải thích', options: [], answers: ['Đáp án chuẩn\nGiải thích.'], explanation: '', context: 'Bảng số liệu' };
    const set = makeSet('mixed', 'Địa lí 10', 1, [base, { ...base, id: 'skip' }, essay, { ...essay, id: 'skip-essay' }]);
    const { page, component, click, refresh } = await createPage(async () => [set]);
    await click('.set-row');
    await click('.option:first-of-type input'); await click('.submit-next'); await click('.submit-next');
    expect(page.querySelector('.question-context')?.textContent).toContain('Bảng số liệu');
    const input = page.querySelector<HTMLTextAreaElement>('textarea')!;
    input.value = 'Bài của em'; input.dispatchEvent(new Event('input')); await refresh();
    await click('.submit-next'); await click('.submit');
    expect(page.querySelector('.result')?.textContent).toContain('1/2 câu trắc nghiệm');
    expect(page.querySelector('.result')?.textContent).toContain('1 câu chưa trả lời');
    expect(page.querySelector('.result')?.textContent).toContain('không tính điểm');
    expect(document.activeElement).toBe(page.querySelector('#practice-result'));
    expect(page.querySelector('.essay-comparison .hint')?.textContent).toContain('Em chưa viết câu trả lời');
    await click('.prev-question');
    expect(page.querySelector('.essay-reference')?.textContent).toContain('Đáp án chuẩn\nGiải thích.');
    expect(page.querySelector('textarea')?.value).toBe('Bài của em');
    expect(page.querySelector('textarea')?.readOnly).toBe(true);
    component.writeEssay(essay, 'Sửa sau nộp');
    expect(component.selection()['essay']).toEqual(['Bài của em']);
  });
});
