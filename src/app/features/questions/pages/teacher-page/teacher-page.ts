import { NgTemplateOutlet } from '@angular/common';
import { Reveal } from '../../../../shared/directives/reveal';
import { Component, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TeacherAuthService } from '../../../../core/firebase/teacher-auth.service';
import { QuestionLibraryService } from '../../../../core/firebase/question-library.service';
import { downloadQuestionTemplate, parseTeacherWorkbook, type TemplateVariant } from '../../../../core/firebase/question-excel';
import { QUESTION_TYPE_LABELS, type LearningQuestion, type QuestionSet } from '../../../../core/firebase/question.models';
import { normalizeSubject, SUGGESTED_SUBJECTS, validSubject } from '../../../../core/firebase/question-subjects';
import { loadGeographyQuestionSets, type SuppliedQuestionSet } from '../../../../core/firebase/supplied-question-sets';

@Component({
  selector: 'app-teacher-page',
  imports: [Reveal, RouterLink, NgTemplateOutlet],
  templateUrl: './teacher-page.html',
  styleUrl: './teacher-page.scss',
})
export class TeacherPage implements OnInit {
  readonly auth = inject(TeacherAuthService);
  private readonly library = inject(QuestionLibraryService);
  readonly labels = QUESTION_TYPE_LABELS;
  readonly mode = signal<QuestionSet['mode']>('questions');
  readonly username = signal('');
  readonly password = signal('');
  readonly title = signal('');
  readonly subject = signal('Giáo dục địa phương');
  readonly subjects = SUGGESTED_SUBJECTS;
  readonly suppliedSets = signal<SuppliedQuestionSet[]>([]);
  readonly suppliedKind = signal('topic');
  readonly suppliedId = signal('');
  readonly suppliedOptions = computed(() => this.suppliedSets().filter(set => set.kind === this.suppliedKind()));
  readonly subjectValid = computed(() => validSubject(this.subject()));
  readonly createTest = signal(false);
  readonly fileName = signal('');
  readonly preview = signal<LearningQuestion[]>([]);
  readonly busy = signal(false);
  readonly templateBusy = signal(false);
  readonly templateError = signal('');
  readonly error = signal('');
  readonly success = signal('');
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');
  private selectionVersion = 0;
  private pickerBackup?: File;
  private pendingImport?: Promise<string | null>;
  readonly waitingForBank = signal(false);

  ngOnInit(): void {
    void this.auth.initialize().catch(() => {
      this.error.set('Chưa kết nối được tài khoản giáo viên. Vui lòng tải lại trang để thử lại.');
    });
  }

  async login(): Promise<void> {
    if (this.busy() || !this.username().trim() || !this.password()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.login(this.username().trim(), this.password());
      this.password.set('');
      if (!this.auth.isTeacher()) this.error.set('Tài khoản này chưa có quyền biên tập nội dung.');
    } catch {
      this.error.set(this.auth.error() || 'Đăng nhập chưa thành công. Kiểm tra tài khoản và mật khẩu rồi thử lại.');
    } finally {
      this.busy.set(false);
    }
  }

  async logout(): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.logout();
      this.clearDraft();
    } catch {
      this.error.set('Chưa đăng xuất được. Vui lòng thử lại.');
    } finally {
      this.busy.set(false);
    }
  }

  changeMode(mode: QuestionSet['mode']): void {
    if (this.busy() || this.templateBusy() || this.mode() === mode) return;
    this.templateError.set('');
    this.mode.set(mode);
    this.clearDraft();
    const input = this.fileInput()?.nativeElement;
    if (input) input.value = '';
  }

  async downloadTemplate(variant: TemplateVariant = 'standard'): Promise<void> {
    if (this.templateBusy()) return;
    this.templateBusy.set(true);
    this.templateError.set('');
    try {
      await downloadQuestionTemplate(this.mode(), variant);
    } catch {
      this.templateError.set('Chưa tạo được tệp Excel mẫu. Vui lòng thử lại.');
    } finally {
      this.templateBusy.set(false);
    }
  }

  async loadSupplied(): Promise<void> {
    if (this.busy() || !this.auth.isTeacher() || this.mode() !== 'questions') return;
    this.busy.set(true); this.error.set('');
    try { this.suppliedSets.set(await loadGeographyQuestionSets()); }
    catch { this.error.set('Chưa tải được bộ đề Địa lí 10 từ đề cương. Thầy cô có thể thử nạp lại.'); }
    finally { this.busy.set(false); }
  }

  previewSupplied(): void {
    if (this.busy() || !this.auth.isTeacher() || this.mode() !== 'questions') return;
    const set = this.suppliedOptions().find(set => set.id === this.suppliedId());
    if (!set) return;
    ++this.selectionVersion;
    this.subject.set('Địa lí'); this.title.set(set.title);
    this.fileName.set('Đề cương Địa lí 10 · Kết nối tri thức');
    this.preview.set(set.questions.map(question => ({ ...question, options: [...question.options], answers: [...question.answers] })));
    this.error.set(''); this.success.set('');
    const input = this.fileInput()?.nativeElement;
    if (input) input.value = '';
  }

  changeSubject(value: string): void {
    if (this.busy()) return;
    this.subject.set(value);
    ++this.selectionVersion;
    this.preview.set([]);
    this.fileName.set('');
    this.error.set('');
    this.success.set('');
    const input = this.fileInput()?.nativeElement;
    if (input) input.value = '';
  }

  prepareFilePicker(input: HTMLInputElement): void {
    // Chromium can treat a changed workbook at the same path as a cancelled choice.
    this.pickerBackup = input.files?.[0];
    input.value = '';
  }

  restoreFilePicker(input: HTMLInputElement): void {
    const previous = this.pickerBackup;
    this.pickerBackup = undefined;
    if (!previous || previous.name !== this.fileName() || input.files?.length || typeof DataTransfer === 'undefined') return;
    const selection = new DataTransfer();
    selection.items.add(previous);
    input.files = selection.files;
  }

  async chooseFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file && this.pickerBackup) return this.restoreFilePicker(input);
    this.pickerBackup = undefined;
    const version = ++this.selectionVersion;
    this.preview.set([]);
    this.fileName.set(file?.name ?? '');
    this.error.set('');
    this.success.set('');
    if (!file) return;
    if (!this.subjectValid()) {
      this.error.set('Nhập tên môn học từ 1 đến 80 ký tự trước khi chọn tệp.');
      return;
    }
    if (!/\.xlsx$/i.test(file.name)) {
      this.error.set('Hãy chọn tệp Excel .xlsx theo mẫu.');
      return;
    }
    this.busy.set(true);
    try {
      const questions = await parseTeacherWorkbook(file, this.mode(), this.subject());
      if (version === this.selectionVersion) this.preview.set(questions);
    } catch (error) {
      if (version === this.selectionVersion) {
        this.error.set(error instanceof Error ? error.message : 'Không đọc được tệp Excel. Vui lòng kiểm tra mẫu và thử lại.');
      }
    } finally {
      if (version === this.selectionVersion) this.busy.set(false);
    }
  }

  // Let the bank read only after import invalidates its cache. On failure
  // keep the current draft in place instead of navigating away from the error.
  canOpenBank(): boolean | Promise<boolean> {
    if (!this.pendingImport) return true;
    this.waitingForBank.set(true);
    return this.pendingImport.then(() => true, () => false);
  }

  async publish(fileInput: HTMLInputElement): Promise<void> {
    const title = this.title().trim();
    if (this.busy() || !this.auth.isTeacher() || (this.createTest() && !title) || !this.preview().length) return;
    this.busy.set(true);
    this.error.set('');
    this.success.set('');
    try {
      this.pendingImport = this.library.importQuestions(title, this.mode(), this.preview(), this.createTest());
      await this.pendingImport;
      this.success.set(this.createTest()
        ? `Đã lưu ${this.preview().length} câu vào ngân hàng và đăng bài “${title}”.`
        : `Đã lưu ${this.preview().length} câu môn ${normalizeSubject(this.subject())} vào ngân hàng ${this.mode() === 'questions' ? 'câu hỏi' : 'trò chơi'}.`);
      this.clearDraft(false);
      fileInput.value = '';
    } catch (error) {
      this.error.set(error instanceof Error && error.message
        ? error.message
        : 'Chưa đăng được bộ câu hỏi. Nội dung vẫn ở đây để thầy cô thử lại.');
    } finally {
      this.pendingImport = undefined;
      this.waitingForBank.set(false);
      this.busy.set(false);
    }
  }

  private clearDraft(clearMessages = true): void {
    this.pickerBackup = undefined;
    ++this.selectionVersion;
    this.title.set('');
    this.createTest.set(false);
    this.preview.set([]);
    this.fileName.set('');
    if (clearMessages) { this.error.set(''); this.success.set(''); }
  }
}
