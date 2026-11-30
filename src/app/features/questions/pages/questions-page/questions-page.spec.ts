import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { QuestionLibraryService } from '../../../../core/firebase/question-library.service';
import type { QuestionSet } from '../../../../core/firebase/question.models';
import { QuestionsPage } from './questions-page';

async function createPage(list: () => Promise<QuestionSet[]>) {
  await TestBed.configureTestingModule({
    imports: [QuestionsPage],
    providers: [provideRouter([]), { provide: QuestionLibraryService, useValue: { list } }],
  }).compileComponents();
  const fixture = TestBed.createComponent(QuestionsPage);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return { fixture, page: fixture.nativeElement as HTMLElement, component: fixture.componentInstance };
}

describe('QuestionsPage', () => {
  it('sorts filtered tests by Vietnamese numeric title or creation time and retains the order after closing a test', async () => {
    const question = { id: 'q', type: 'single' as const, prompt: 'A?', options: ['A', 'B'], answers: ['A'], explanation: '', subject: 'Địa lí' };
    const set = (id: string, title: string, createdAt: number, subject = 'Địa lí'): QuestionSet =>
      ({ id, title, createdAt, createdBy: 'teacher', mode: 'questions', questions: [{ ...question, subject }] });
    const sets = [set('ten', 'Bài 10. Khí hậu', 10), set('two', 'Bài 2. Bản đồ', 30), set('one', 'Bài 1. Địa lí', 20), set('math', 'Toán', 40, 'Toán')];
    const { fixture, page } = await createPage(() => Promise.resolve(sets));
    const titles = () => [...page.querySelectorAll('.set-card .catalog-card-title')].map(item => item.textContent!.trim());
    expect(titles()).toEqual(['Bài 1. Địa lí', 'Bài 2. Bản đồ', 'Bài 10. Khí hậu', 'Toán']);
    const subject = page.querySelector<HTMLSelectElement>('app-subject-filter select')!;
    subject.value = 'subject:địa lí'; subject.dispatchEvent(new Event('change')); await fixture.whenStable();
    for (const [value, expected] of [
      ['title-asc', ['Bài 1. Địa lí', 'Bài 2. Bản đồ', 'Bài 10. Khí hậu']],
      ['title-desc', ['Bài 10. Khí hậu', 'Bài 2. Bản đồ', 'Bài 1. Địa lí']],
      ['newest', ['Bài 2. Bản đồ', 'Bài 1. Địa lí', 'Bài 10. Khí hậu']],
      ['oldest', ['Bài 10. Khí hậu', 'Bài 1. Địa lí', 'Bài 2. Bản đồ']],
    ] as const) {
      const select = page.querySelector<HTMLSelectElement>('#question-sort')!;
      select.value = value; select.dispatchEvent(new Event('change')); await fixture.whenStable();
      expect(titles()).toEqual(expected);
    }
    expect(sets.map(item => item.id)).toEqual(['ten', 'two', 'one', 'math']);
    page.querySelector<HTMLButtonElement>('.set-card')!.click(); await fixture.whenStable();
    page.querySelector<HTMLButtonElement>('.back')!.click(); await fixture.whenStable();
    expect(page.querySelector<HTMLSelectElement>('#question-sort')!.value).toBe('oldest');
    expect(titles()).toEqual(['Bài 10. Khí hậu', 'Bài 1. Địa lí', 'Bài 2. Bản đồ']);
  });

  it('keeps the displayed subject and curriculum selections when returning from a test', async () => {
    const question = { id: 'q', type: 'single' as const, prompt: 'A?', options: ['A', 'B'], answers: ['A'], explanation: '', subject: 'Địa lí', grade: '10', chapter: 'Chương 1', topic: 'Bài 1' };
    const set: QuestionSet = { id: 'geo', title: 'Địa lí', mode: 'questions', createdAt: 1, createdBy: 'teacher', questions: [question] };
    const { fixture, page } = await createPage(() => Promise.resolve([set]));
    const select = async (selector: string, value: string) => {
      const input = page.querySelector<HTMLSelectElement>(selector)!;
      input.value = value; input.dispatchEvent(new Event('change'));
      await fixture.whenStable();
    };
    await select('app-subject-filter select', 'subject:địa lí');
    await select('app-curriculum-filter select:nth-of-type(1)', '10');
    await select('app-curriculum-filter label:nth-of-type(2) select', 'Chương 1');
    await select('app-curriculum-filter label:nth-of-type(3) select', 'Bài 1');
    page.querySelector<HTMLButtonElement>('.set-card')!.click(); await fixture.whenStable();
    page.querySelector<HTMLButtonElement>('.back')!.click(); await fixture.whenStable();
    expect(page.querySelector<HTMLSelectElement>('app-subject-filter select')!.value).toBe('subject:địa lí');
    expect([...page.querySelectorAll<HTMLSelectElement>('app-curriculum-filter select')].map(input => input.value))
      .toEqual(['10', 'Chương 1', 'Bài 1']);
    expect(page.querySelectorAll('.set-card')).toHaveLength(1);
  });

  it('shows essay answers beside the submitted response, excludes them from scores, and resets both kinds of answer', async () => {
    const set: QuestionSet = { id: 'mixed-essay', title: 'Địa lí 10', mode: 'questions', createdAt: 1, createdBy: 'teacher', questions: [
      { id: 'mc', type: 'single', prompt: 'Chọn A', options: ['A', 'B'], answers: ['A'], explanation: '' },
      { id: 'essay', type: 'essay', prompt: 'Giải thích', options: [], answers: ['Đáp án chuẩn\nGiải thích đầy đủ.'], explanation: '', context: 'Bảng số liệu' },
      { id: 'empty-essay', type: 'essay', prompt: 'So sánh', options: [], answers: ['Tham khảo'], explanation: '' },
    ] };
    const { fixture, page, component } = await createPage(() => Promise.resolve([set]));
    component.open(set);
    await fixture.whenStable();
    expect(page.querySelector('.essay-reference')).toBeNull();
    expect(page.querySelector('.question-context')?.textContent).toContain('Bảng số liệu');
    const essay = page.querySelector<HTMLTextAreaElement>('textarea')!;
    essay.value = 'Bài làm riêng của em'; essay.dispatchEvent(new Event('input'));
    component.choose(set.questions[0], 'A');
    component.submit();
    await fixture.whenStable();
    expect(page.querySelector('.essay-reference')?.textContent).toContain('Đáp án chuẩn');
    expect(essay.value).toBe('Bài làm riêng của em');
    expect(essay.readOnly).toBe(true);
    expect(page.querySelector('.result')?.textContent).toContain('1/1 câu trắc nghiệm');
    expect(page.querySelector('.result')?.textContent).not.toContain('chưa trả lời được tính');
    expect(page.querySelectorAll('.essay-comparison .feedback,.essay-comparison .answer-wrong,.essay-comparison .answer-correct')).toHaveLength(0);
    expect(page.querySelectorAll('.essay-comparison')[1].textContent).toContain('Em chưa viết câu trả lời');
    component.writeEssay(set.questions[1], 'Không được thay bài sau nộp');
    expect(component.selection()['essay']).toEqual(['Bài làm riêng của em']);
    component.retry();
    await fixture.whenStable();
    expect(page.querySelector('.essay-reference')).toBeNull();
    expect(page.querySelector<HTMLTextAreaElement>('textarea')?.value).toBe('');
    expect(page.querySelector<HTMLTextAreaElement>('textarea')?.readOnly).toBe(false);
    component.open({ ...set, questions: [set.questions[1]] }); component.submit();
    await fixture.whenStable();
    expect(page.querySelector('.result')?.textContent).not.toContain('0/0');
    expect(page.querySelector('.result')?.textContent).toContain('không tính điểm');
  });

  it('filters on curriculum tags of the same question and resets dependent filters on subject changes', async () => {
    const question = { id: 'q', type: 'single' as const, prompt: 'A?', options: ['A', 'B'], answers: ['A'], explanation: '', subject: 'Địa lí', grade: '10', chapter: 'Chương 1', topic: 'Bài 1' };
    const set: QuestionSet = { id: 'geo', title: 'Địa lí', mode: 'questions', createdAt: 1, createdBy: 'teacher', questions: [question] };
    const { fixture, page, component } = await createPage(() => Promise.resolve([set]));
    component.topic.set('Bài 1'); await fixture.whenStable();
    expect(page.querySelectorAll('.set-card')).toHaveLength(1);
    component.chapter.set('Chương 2'); await fixture.whenStable();
    expect(page.querySelectorAll('.set-card')).toHaveLength(0);
    component.changeSubject('subject:địa lí'); await fixture.whenStable();
    expect(component.topic()).toBe(''); expect(component.chapter()).toBe('');
    expect(page.querySelectorAll('.set-card')).toHaveLength(1);
    expect(page.querySelector('app-curriculum-filter')?.textContent).toContain('Bài 1');
  });
  it('filters published tests and samples by subject, including legacy and mixed-subject tests, with a full filter reset', async () => {
    const question = { id: 'q', type: 'yesno' as const, prompt: 'Đúng hay sai?', options: ['Đúng', 'Sai'], answers: ['true'], explanation: '' };
    const maths: QuestionSet = { id: 'maths', title: 'Ôn Toán', mode: 'questions', questions: [{ ...question, subject: 'Toán' }], createdAt: 1, createdBy: 'teacher' };
    const legacy: QuestionSet = { ...maths, id: 'old', title: 'Bài cũ', questions: [question] };
    const mixed: QuestionSet = { ...maths, id: 'mixed', title: 'Liên môn', questions: [{ ...question, subject: 'Toán' }, { ...question, id: 'q2', subject: 'Tiếng Việt' }] };
    const { fixture, page } = await createPage(() => Promise.resolve([maths, legacy, mixed]));
    const select = page.querySelector<HTMLSelectElement>('app-subject-filter select')!;
    select.value = 'subject:tiếng việt';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(Array.from(page.querySelectorAll('.set-card .catalog-card-title')).map(el => el.textContent?.trim())).toEqual(['Liên môn']);
    expect(page.querySelector('.set-card')?.textContent).toContain('Tiếng Việt');
    expect(page.querySelector('.demo-button')).toBeNull();
    page.querySelector<HTMLButtonElement>('app-subject-filter button')!.click();
    fixture.detectChanges();
    expect(page.querySelectorAll('.set-card')).toHaveLength(3);
    expect(page.querySelector('.demo-button')).not.toBeNull();
    select.value = 'unassigned';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(page.querySelectorAll('.set-card')).toHaveLength(1);
    expect(page.querySelector('.set-card')?.textContent).toContain('Bài cũ');
  });

  it('reveals correct choices and selected mistakes only after saving, and clears them on retry', async () => {
    const { fixture, page, component } = await createPage(() => Promise.resolve([]));
    component.open(component.demo);
    fixture.detectChanges();
    const questions = component.demo.questions;
    component.choose(questions[0], questions[0].options[1]);
    component.choose(questions[1], questions[1].options[0]);
    component.choose(questions[1], questions[1].options[2]);
    component.choose(questions[2], 'Sai');
    fixture.detectChanges();
    expect(page.querySelector('.answer-correct,.answer-wrong')).toBeNull();
    component.submit();
    fixture.detectChanges();
    expect(page.querySelectorAll('.answer-wrong')).toHaveLength(3);
    expect(page.querySelectorAll('.answer-correct')).toHaveLength(4);
    const yesno = page.querySelectorAll('.question-card')[2];
    expect(yesno.querySelector('.answer-correct')?.textContent).toContain('Đúng');
    expect(yesno.querySelector('.answer-wrong')?.textContent).toContain('Sai');
    component.retry();
    fixture.detectChanges();
    expect(page.querySelector('.answer-correct,.answer-wrong')).toBeNull();
  });
  it('shows a catalog error and opens the sample only on request', async () => {
    const { fixture, page } = await createPage(() => Promise.reject(new Error('offline')));
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Chưa tải được');
    expect(page.querySelector('.question-card')).toBeNull();
    page.querySelector<HTMLButtonElement>('.demo-button')!.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(page.querySelectorAll('.question-card')).toHaveLength(3);
    expect(document.activeElement).toBe(page.querySelector('#active-set-title'));
    page.querySelector<HTMLButtonElement>('.back')!.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.activeElement).toBe(page.querySelector('#question-catalog-title'));
  });

  it('grades the whole test once, counting unanswered questions, only after saving', async () => {
    const { fixture, page, component } = await createPage(() => Promise.resolve([]));
    page.querySelector<HTMLButtonElement>('.demo-button')!.click();
    fixture.detectChanges();
    const cards = page.querySelectorAll<HTMLElement>('.question-card');
    cards[0].querySelector<HTMLInputElement>('input')!.click();
    cards[1].querySelector<HTMLInputElement>('input')!.click();
    fixture.detectChanges();
    expect(page.querySelector('.feedback')).toBeNull();
    expect(page.querySelector('.result')).toBeNull();
    expect(page.querySelectorAll('.submit')).toHaveLength(1);
    expect(cards[0].querySelector('input')?.type).toBe('radio');
    expect(cards[1].querySelector('input')?.type).toBe('checkbox');

    page.querySelector<HTMLButtonElement>('.submit')!.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(page.querySelector('.result')?.textContent).toContain('1/3 câu');
    expect(page.querySelector('.result')?.textContent).toContain('1 câu chưa trả lời');
    expect(page.querySelectorAll('.feedback')).toHaveLength(3);
    expect(cards[2].querySelector('.feedback')?.textContent).toContain('chưa trả lời');
    expect(cards[2].querySelector('.feedback')?.textContent).toContain('Đáp án đúng: Đúng');
    expect(page.querySelectorAll('input:disabled')).toHaveLength(8);
    expect(document.activeElement).toBe(page.querySelector('#practice-result'));
    component.submit();
    fixture.detectChanges();
    expect(page.querySelector('.result')?.textContent).toContain('1/3 câu');
  });

  it('resets all answers and changes sets without carrying over results', async () => {
    const other: QuestionSet = {
      id: 'other', title: 'Bộ khác', mode: 'questions', createdAt: 1, createdBy: 'teacher',
      questions: [{ id: 'q', type: 'yesno', prompt: 'Đúng hay sai?', options: ['Đúng', 'Sai'], answers: ['false'], explanation: '' }],
    };
    const { fixture, page } = await createPage(() => Promise.resolve([other]));
    page.querySelector<HTMLButtonElement>('.demo-button')!.click();
    fixture.detectChanges();
    page.querySelector<HTMLInputElement>('.question-card input')!.click();
    page.querySelector<HTMLButtonElement>('.submit')!.click();
    fixture.detectChanges();
    page.querySelector<HTMLButtonElement>('.submit')!.click();
    fixture.detectChanges();
    expect(page.querySelectorAll('input:checked')).toHaveLength(0);
    expect(page.querySelector('.result')).toBeNull();
    expect(page.querySelector('.feedback')).toBeNull();
    expect(page.querySelectorAll('input:disabled')).toHaveLength(0);
    page.querySelector<HTMLButtonElement>('.back')!.click();
    fixture.detectChanges();
    page.querySelector<HTMLButtonElement>('.set-card')!.click();
    fixture.detectChanges();
    expect(page.querySelector('#active-set-title')?.textContent).toContain('Bộ khác');
    expect(page.querySelector('.result')).toBeNull();
  });

  it('switches the entire choice grid to one column when an option is long', async () => {
    const set: QuestionSet = {
      id: 'layout', title: 'Bố cục', mode: 'questions', createdAt: 1, createdBy: 'teacher',
      questions: [
        { id: 'short', type: 'single', prompt: 'Ngắn', options: ['Một', 'Hai', 'Ba', 'Bốn'], answers: ['Một'], explanation: '' },
        { id: 'long', type: 'multiple', prompt: 'Dài', options: ['Một', 'Hai', 'Một lựa chọn dài hơn bốn mươi tám ký tự để được hiển thị trên cả hàng', 'Bốn'], answers: ['Một'], explanation: '' },
      ],
    };
    const { fixture, page } = await createPage(() => Promise.resolve([set]));
    page.querySelector<HTMLButtonElement>('.set-card')!.click();
    fixture.detectChanges();
    const grids = page.querySelectorAll('.options');
    expect(grids[0].classList.contains('long-options')).toBe(false);
    expect(grids[1].classList.contains('long-options')).toBe(true);
    expect(grids[0].querySelectorAll('label.option')).toHaveLength(4);
    expect(grids[1].querySelectorAll('label.option')).toHaveLength(4);
  });
});
