import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TeacherAuthService } from '../../../../core/firebase/teacher-auth.service';
import { QuestionLibraryService } from '../../../../core/firebase/question-library.service';
import { TeacherPage } from './teacher-page';
import * as xlsx from 'xlsx';

describe('TeacherPage', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('previews a supplied source set and preserves its source tags only after explicit publication', async () => {
    const question = { id: 'geo10-b01-c05', type: 'essay' as const, prompt: 'Nêu vai trò.', options: [], answers: ['Đáp án'],
      explanation: '', subject: 'Địa lí', grade: '10', chapter: 'Mở đầu', topic: 'Bài 1', context: 'Dữ liệu', source: 'Đề cương' };
    const auth = { user: signal<unknown>({ uid: 'teacher' }), ready: signal(true), isTeacher: signal(true), error: signal(''), initialize: vi.fn(async () => {}) };
    const library = { importQuestions: vi.fn(async () => null) };
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ questions: [question], sets: [
      { id: 'geo10-topic-01', title: 'Địa lí · Bài 1', kind: 'topic', questionIds: [question.id] },
    ] }))));
    try {
      await TestBed.configureTestingModule({ imports: [TeacherPage], providers: [provideRouter([]),
        { provide: TeacherAuthService, useValue: auth }, { provide: QuestionLibraryService, useValue: library }] }).compileComponents();
      const fixture = TestBed.createComponent(TeacherPage);
      await fixture.whenStable();
      await fixture.componentInstance.loadSupplied();
      fixture.componentInstance.suppliedId.set('geo10-topic-01');
      fixture.componentInstance.previewSupplied();
      await fixture.whenStable();
      expect(fixture.componentInstance.preview()).toEqual([question]);
      expect(library.importQuestions).not.toHaveBeenCalled();
      expect(fixture.nativeElement.textContent).toContain('Đề cương');
      fixture.componentInstance.createTest.set(true);
      await fixture.componentInstance.publish(fixture.nativeElement.querySelector('#question-file'));
      expect(library.importQuestions).toHaveBeenCalledWith('Địa lí · Bài 1', 'questions', [question], true);
    } finally { vi.unstubAllGlobals(); }
  });

  it('imports the selected subject and requires a new preview after changing subjects', async () => {
    const auth = {
      user: signal<unknown>({ uid: 'teacher' }), ready: signal(true), isTeacher: signal(true), error: signal(''),
      initialize: vi.fn(async () => {}),
    };
    const library = { importQuestions: vi.fn(async () => 'questions-0') };
    await TestBed.configureTestingModule({
      imports: [TeacherPage], providers: [provideRouter([]),
        { provide: TeacherAuthService, useValue: auth }, { provide: QuestionLibraryService, useValue: library }],
    }).compileComponents();
    const fixture = TestBed.createComponent(TeacherPage);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const subject = page.querySelector<HTMLInputElement>('#question-subject')!;
    const fileInput = page.querySelector<HTMLInputElement>('#question-file')!;
    subject.value = '';
    subject.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fileInput.disabled).toBe(true);
    subject.value = 'Toán';
    subject.dispatchEvent(new Event('input'));
    const book = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(book, xlsx.utils.aoa_to_sheet([
      ['Loại câu hỏi', 'Câu hỏi', 'Lựa chọn', 'Đáp án', 'Giải thích'],
      ['single', 'Một cộng một?', '1|2', '2', ''],
    ]), 'Questions');
    const file = new File([xlsx.write(book, { type: 'array', bookType: 'xlsx' })], 'subjects.xlsx');
    Object.defineProperty(fileInput, 'files', { value: [file], configurable: true });
    await fixture.componentInstance.chooseFile({ target: fileInput } as unknown as Event);
    fixture.detectChanges();
    expect(fixture.componentInstance.preview()[0].subject).toBe('Toán');
    expect(page.querySelector('.preview-head')?.textContent).toContain('Toán');
    page.querySelector<HTMLButtonElement>('.mode-switch .active')!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.preview()).toHaveLength(1);
    expect(page.querySelector('.file-tools .download')?.textContent).toContain('Tải mẫu câu hỏi (.xlsx)');
    subject.value = 'Kĩ năng sống';
    subject.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.preview()).toEqual([]);
    expect(library.importQuestions).not.toHaveBeenCalled();
    Object.defineProperty(fileInput, 'files', { value: [file], configurable: true });
    await fixture.componentInstance.chooseFile({ target: fileInput } as unknown as Event);
    await fixture.componentInstance.publish(fileInput);
    expect(library.importQuestions).toHaveBeenCalledWith('', 'questions', [expect.objectContaining({ subject: 'Kĩ năng sống' })], false);
  });

  it('resets the native picker for same-path corrections but keeps the draft on cancel', async () => {
    const auth = { user: signal({ uid: 'teacher' }), ready: signal(true), isTeacher: signal(true), initialize: vi.fn(async () => {}) };
    const library = { importQuestions: vi.fn() };
    await TestBed.configureTestingModule({ imports: [TeacherPage], providers: [provideRouter([]),
      { provide: TeacherAuthService, useValue: auth }, { provide: QuestionLibraryService, useValue: library }] }).compileComponents();
    const fixture = TestBed.createComponent(TeacherPage);
    const page = fixture.componentInstance;
    const workbook = new File([], 'mau-cau-hoi-on-tap.xlsx');
    page.fileName.set(workbook.name);
    page.preview.set([{ id: 'q-1', type: 'yesno', prompt: 'Bản đồ giúp tìm vị trí.', options: ['Đúng', 'Sai'], answers: ['true'], explanation: '' }]);
    page.createTest.set(true);
    page.title.set('Lớp 4 · Sơ đồ');
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('#question-file') as HTMLInputElement;
    Object.defineProperty(input, 'files', { value: [workbook], configurable: true });
    const reset = vi.spyOn(input, 'value', 'set');
    input.click();
    expect(reset).toHaveBeenCalledWith('');
    input.dispatchEvent(new Event('cancel'));
    fixture.detectChanges();
    expect(page.fileName()).toBe(workbook.name);
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(fixture.nativeElement.querySelector('#question-title').value).toBe('Lớp 4 · Sơ đồ');
    expect(fixture.nativeElement.querySelector('.publish-row button').disabled).toBe(false);
    expect(library.importQuestions).not.toHaveBeenCalled();
  });

  it('offers the template before login but keeps the importer behind teacher permission', async () => {
    const auth = {
      user: signal<unknown>(null), ready: signal(true), isTeacher: signal(false), error: signal(''),
      initialize: vi.fn(async () => {}), login: vi.fn(async () => {}), logout: vi.fn(async () => {}),
    };
    const library = { importQuestions: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [TeacherPage],
      providers: [
        provideRouter([]),
        { provide: TeacherAuthService, useValue: auth },
        { provide: QuestionLibraryService, useValue: library },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(TeacherPage);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('#question-file')).toBeNull();
    expect(page.querySelector<HTMLButtonElement>('.download')?.disabled).toBe(false);
    expect(page.querySelector('.download')?.textContent).toContain('Tải mẫu câu hỏi (.xlsx)');
    page.querySelector<HTMLButtonElement>('.mode-switch button:last-child')!.click();
    fixture.detectChanges();
    expect(page.querySelector('.download')?.textContent).toContain('Tải mẫu trò chơi (.xlsx)');
    expect(page.querySelector('.template-downloads .secondary')).not.toBeNull();

    auth.user.set({ uid: 'teacher' });
    fixture.detectChanges();
    expect(page.textContent).toContain('Chưa có quyền biên tập');
    expect(page.querySelector('#question-file')).toBeNull();
    expect(library.importQuestions).not.toHaveBeenCalled();
  });

  it('locks the title while saving and keeps the preview editable after a failed write', async () => {
    const auth = { user: signal({ uid: 'teacher' }), ready: signal(true), isTeacher: signal(true), initialize: vi.fn(async () => {}) };
    let reject!: (reason: Error) => void;
    const library = { importQuestions: vi.fn(async () => 'questions-0')
      .mockImplementationOnce(() => new Promise<string>((_, fail) => { reject = fail; })) };
    await TestBed.configureTestingModule({ imports: [TeacherPage], providers: [provideRouter([]),
      { provide: TeacherAuthService, useValue: auth }, { provide: QuestionLibraryService, useValue: library }] }).compileComponents();
    const fixture = TestBed.createComponent(TeacherPage);
    const page = fixture.componentInstance;
    page.preview.set([{ id: 'q-1', type: 'yesno', prompt: 'Đông đối diện Tây?', options: ['Đúng', 'Sai'], answers: ['true'], explanation: '' }]);
    page.createTest.set(true);
    page.title.set('Bài 1');
    fixture.detectChanges();
    const title = fixture.nativeElement.querySelector('#question-title') as HTMLInputElement;
    const file = fixture.nativeElement.querySelector('#question-file') as HTMLInputElement;
    const pending = page.publish(file);
    fixture.detectChanges();
    expect(title.disabled).toBe(true);
    reject(new Error('Thử lại'));
    await pending;
    fixture.detectChanges();
    expect(title.disabled).toBe(false);
    expect(title.value).toBe('Bài 1');
    expect(page.preview()).toHaveLength(1);
    title.value = '  Bài 2  ';
    title.dispatchEvent(new Event('input'));
    const retry = page.publish(file);
    page.title.set('Bài 3');
    await retry;
    expect(library.importQuestions).toHaveBeenLastCalledWith('Bài 2', 'questions', expect.any(Array), true);
    expect(page.success()).toContain('“Bài 2”');
  });

  it('waits to open the bank for a pending import and stays on the draft after failure', async () => {
    const auth = { user: signal({ uid: 'teacher' }), ready: signal(true), isTeacher: signal(true), initialize: vi.fn(async () => {}) };
    let reject!: (reason: Error) => void;
    const library = { importQuestions: vi.fn(async () => null)
      .mockImplementationOnce(() => new Promise<null>((_, fail) => { reject = fail; })) };
    await TestBed.configureTestingModule({ imports: [TeacherPage], providers: [provideRouter([]),
      { provide: TeacherAuthService, useValue: auth }, { provide: QuestionLibraryService, useValue: library }] }).compileComponents();
    const fixture = TestBed.createComponent(TeacherPage);
    const page = fixture.componentInstance;
    page.preview.set([{ id: 'q-1', type: 'yesno', prompt: 'Bản đồ giúp tìm vị trí.', options: ['Đúng', 'Sai'], answers: ['true'], explanation: '' }]);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('#question-file') as HTMLInputElement;
    expect(page.canOpenBank()).toBe(true);
    const saving = page.publish(input);
    const navigation = page.canOpenBank();
    expect(page.waitingForBank()).toBe(true);
    reject(new Error('Chưa lưu được.'));
    expect(await navigation).toBe(false);
    await saving;
    expect(page.preview()).toHaveLength(1);
    expect(page.waitingForBank()).toBe(false);
    const retry = page.publish(input);
    expect(await page.canOpenBank()).toBe(true);
    await retry;
    expect(page.preview()).toHaveLength(0);
    expect(page.waitingForBank()).toBe(false);
    expect(page.canOpenBank()).toBe(true);
    expect(library.importQuestions).toHaveBeenCalledTimes(2);
  });

  it('saves a prepared preview to the bank once, then offers creating a test', async () => {
    const auth = {
      user: signal<unknown>({ uid: 'teacher' }), ready: signal(true), isTeacher: signal(true), error: signal(''),
      initialize: vi.fn(async () => {}), login: vi.fn(async () => {}), logout: vi.fn(async () => {}),
    };
    const library = { importQuestions: vi.fn(async () => null) };
    await TestBed.configureTestingModule({
      imports: [TeacherPage],
      providers: [
        provideRouter([]),
        { provide: TeacherAuthService, useValue: auth },
        { provide: QuestionLibraryService, useValue: library },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(TeacherPage);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    fixture.componentInstance.preview.set([{
      id: 'q-1', type: 'single', prompt: 'Sông nào mang tên tỉnh Đồng Nai?',
      options: ['Sông Đồng Nai', 'Sông Hồng'], answers: ['Sông Đồng Nai'], explanation: '', difficulty: 3,
    }]);
    fixture.detectChanges();
    expect(page.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(page.querySelector('tbody')?.textContent).toContain('3/5');
    expect(page.querySelector('#question-title')).toBeNull();
    const publish = page.querySelector<HTMLButtonElement>('.publish-row .primary')!;
    publish.click();
    publish.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(library.importQuestions).toHaveBeenCalledTimes(1);
    expect(library.importQuestions).toHaveBeenCalledWith('', 'questions', expect.any(Array), false);
    expect(fixture.componentInstance.preview()).toHaveLength(0);

    page.querySelectorAll<HTMLInputElement>('.import-choice input')[1].click();
    fixture.detectChanges();
    const title = page.querySelector<HTMLInputElement>('#question-title')!;
    title.value = 'Khám phá Đồng Nai';
    title.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.createTest()).toBe(true);
    fixture.componentInstance.preview.set([{
      id: 'q-2', type: 'single', prompt: 'Hướng mặt trời mọc?',
      options: ['Đông', 'Tây'], answers: ['Đông'], explanation: '', difficulty: 1,
    }]);
    fixture.detectChanges();
    page.querySelector<HTMLButtonElement>('.publish-row .primary')!.click();
    await fixture.whenStable();
    expect(library.importQuestions).toHaveBeenCalledWith('Khám phá Đồng Nai', 'questions', expect.any(Array), true);

    page.querySelectorAll<HTMLButtonElement>('.mode-switch button')[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.mode()).toBe('game');
    expect(fixture.componentInstance.preview()).toHaveLength(0);
    expect(fixture.componentInstance.createTest()).toBe(false);
  });

  it('keeps the standard and themed downloads and offers the local timeline only in Questions', async () => {
    const auth = { user: signal({ uid: 'teacher' }), ready: signal(true), isTeacher: signal(true), initialize: vi.fn(async () => {}) };
    await TestBed.configureTestingModule({ imports: [TeacherPage], providers: [provideRouter([]),
      { provide: TeacherAuthService, useValue: auth }, { provide: QuestionLibraryService, useValue: {} }] }).compileComponents();
    const fixture = TestBed.createComponent(TeacherPage);
    fixture.componentInstance.changeSubject('');
    const page = fixture.nativeElement as HTMLElement;
    for (const mode of ['questions', 'game', 'questions'] as const) {
      fixture.componentInstance.changeMode(mode);
      fixture.detectChanges();
      expect(page.querySelectorAll('.download')).toHaveLength(1);
      expect(page.querySelector('.file-tools #question-file:disabled')).not.toBeNull();
      expect(page.querySelector('.file-tools .download:enabled')?.textContent)
        .toContain(mode === 'questions' ? 'Tải mẫu câu hỏi (.xlsx)' : 'Tải mẫu trò chơi (.xlsx)');
      expect(page.querySelectorAll('.file-tools .secondary')).toHaveLength(mode === 'game' ? 1 : 2);
      const local = page.querySelector('.file-tools .tran-bien-download:enabled');
      if (mode === 'game') expect(local).toBeNull();
      else expect(local?.textContent).toContain('Văn Miếu Trấn Biên (.xlsx)');
      expect(page.querySelector('.file-tools .secondary:enabled')?.textContent)
        .toContain(mode === 'game' ? 'Mẫu La bàn và Ba lô (.xlsx)' : 'Mẫu Trục thời gian (.xlsx)');
    }
  });
});
