import { readMathEditor } from '../../math-input/math-answer';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { QuestionLibraryService } from '../../../../core/firebase/question-library.service';
import type { LearningQuestion, QuestionSet } from '../../../../core/firebase/question.models';
import { QuestionsPage } from './questions-page';

// jsdom lacks Element.scrollTo; emulate only scrolling in the retry test environment.
if (typeof HTMLElement.prototype.scrollTo !== 'function') {
  Object.defineProperty(HTMLElement.prototype, 'scrollTo', { configurable: true, value(this: HTMLElement, options?: ScrollToOptions) { if (typeof options?.top === 'number') this.scrollTop=options.top; } });
}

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
  it('sorts timeline ticks without changing the imported order and keeps the selection editable until submit', async () => {
    const q = { ...base, topic: 'Trục thời gian', options: ['2015', '2005', '2010', '2000'], answers: ['2005'] };
    const { page, click } = await createPage(async () => [makeSet('years', 'Trường em', 1, [q])]);
    await click('.set-row:not([data-set-id^="tieng-viet-5-"]):not([data-set-id^="toan-5-"])');
    expect([...page.querySelectorAll('.timeline button')].map(b => b.textContent!.trim())).toEqual(['2000', '2005', '2010', '2015']);
    expect(q.options[0]).toBe('2015');
    await click('.timeline button:first-child');
    await click('.timeline button:nth-child(2)');
    expect(page.querySelector('.year-key, #review-feedback')).toBeNull();
    await click('.page-controls .submit');
    expect(page.querySelector('.year-key:disabled')?.textContent).toContain('2005');
    expect(page.querySelector('#practice-result')?.textContent).toContain('1/1');
    await click('#practice-result .submit');
    expect(page.querySelector('.year-key, .timeline [aria-pressed=true]')).toBeNull();
  });

  it('preserves ordinary single answers when the topic or the four year format does not match', async () => {
    const q = { ...base, options: ['2015', '2005', '2010', '2000'], answers: ['2005'] };
    const { page, click } = await createPage(async () => [makeSet('regular', 'Bài', 1, [q, { ...base, id: 'other', topic: 'Trục thời gian' }])]);
    await click('.set-row:not([data-set-id^="tieng-viet-5-"]):not([data-set-id^="toan-5-"])');
    expect(page.querySelectorAll('input[type=radio]')).toHaveLength(4);
    await click('input[type=radio]');
    expect(page.querySelector('#review-feedback')).not.toBeNull();
    await click('.submit-next');
    expect(page.querySelectorAll('input[type=radio]')).toHaveLength(2);
  });

  it('opens the catalog initially, sorts the visible rows, and restores focus to the original row', async () => {
    const sets = [makeSet('ten', 'Bài 10', 10), makeSet('two', 'Bài 2', 30),
      makeSet('one', 'Bài 1', 20), makeSet('math', 'Toán', 40, [{ ...base, subject: 'Toán' }])];
    const { page, component, select, click, refresh } = await createPage(async () => sets);
    const titles = () => [...page.querySelectorAll('.set-list strong')].map(item => item.textContent!.trim());
    expect(titles()).toEqual(["Bác thợ gốm", "Bài 1", "Bài 2", "Bài 10", "Bình minh trên hồ Trị An", "Đề kiểm tra thử cuối học kì I – Đề 02", "Đề số 01: CHUYỆN MỘT KHU VƯỜN NHỎ", "Đề số 02: QUANG CẢNH LÀNG MẠC NGÀY MÙA", "Đề số 03: BUÔN CHƯ LÊNH ĐÓN CÔ GIÁO", "Đề số 04: SẮC MÀU EM YÊU", "Đề số 05: ƯỚC MƠ CỦA MAI", "Đề số 06: MÙA THẢO QUẢ", "Đề số 07: GÓC THƯ VIỆN DƯỚI GỐC BÀNG", "Đề số 08: SẺ ÚT TẬP BAY", "Đề số 09: NAM VÀ NHỮNG HẠT ĐẬU", "Đề số 10: ÔNG NỘI VÀ NHỮNG CON RỐI", "Đề số 11: CHIẾC CẶP SÁCH MÀU XANH", "Đề số 12: CAO BẰNG", "Đề số 13: CHUYẾN DU HÀNH TỚI HÀNH TINH LAM NGỌC", "Đề số 14: BUỔI SỚM TRONG RỪNG", "Đề số 15: TÙNG VÀ CUỐN SÁCH CỦA ÔNG", "Đề số 16: BỨC TRANH TẶNG ÔNG", "Đề số 17: KHU VƯỜN CỦA BÀ NGOẠI", "Đề số 18: CÁNH DIỀU TUỔI THƠ", "Đề số 19: HÀNH TRÌNH CỦA BẦY ONG", "Đề số 20: BÀI KIỂM TRA ĐIỂM MƯỜI", "Đề số 21: SANG NĂM CON LÊN BẢY", "Đề số 22: CHIẾC BÌNH ĐẦU TIÊN", "Đề số 23: HOA HỌC TRÒ", "Đề số 24: NGƯỜI GÁC RỪNG TÍ HON", "Đề số 25: TÀ ÁO DÀI VIỆT NAM", "Đề số 26: ÚT VỊNH", "Đề số 27: SỰ TÍCH CÂY SÁO TRÚC", "Đề số 28: HOÀNG HÔN TRÊN SÔNG HƯƠNG", "Đề số 29: LỚP HỌC TRÊN ĐƯỜNG", "Đề số 30: MẸ ỐM", "Đôi giày ba ta màu xanh", "Gốm cổ sông Đồng Nai", "Khúc ca rừng xanh", "Ngày hạnh phúc", "Ôn tập cuối học kì I – Toán lớp 5 (100 câu)", "Sắc màu em yêu", "Sự tích cây lúa", "Toán"]);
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
    expect(page.querySelectorAll('.set-list li')).toHaveLength(43);
  });

  it('separates the thirty-eight Vietnamese exams and the two Math 5 exams, keeps each user attempt', async () => {
    const {page,component,refresh,click}=await createPage(async()=>[]);
    component.changeSubject('subject:tiếng việt 5');await refresh();
    expect(component.filteredSets().length).toBe(38);
    await click('.set-row[data-set-id="tieng-viet-5-khuc-ca-rung-xanh"]');
    expect(page.querySelector('#active-set-title')?.textContent).toContain('Khúc ca rừng xanh');
    expect(page.querySelectorAll('.viet-question[data-question]').length).toBe(11);
    expect(page.querySelector('.viet-reading-pane')).not.toBeNull();
    expect(page.querySelector('.official')).toBeNull();
    await click('.back');
    component.changeSubject('subject:toán 5');await refresh();
    expect(component.filteredSets().map(s=>s.id)).toEqual(expect.arrayContaining(['toan-5-de-thi-thu-cuoi-hoc-ki-1-02','toan-5-on-tap-hki-100-cau']));expect(component.filteredSets()).toHaveLength(2);
    await click('.set-row[data-set-id="toan-5-de-thi-thu-cuoi-hoc-ki-1-02"]');
    expect(page.querySelectorAll('.viet-question[data-question]').length).toBe(12);
    expect(page.querySelector('.viet-reading-pane,.viet-reader-trigger')).toBeNull();
    expect(page.querySelector('.official')).toBeNull();
    await click('[data-question="1"] input:nth-of-type(1)');
    expect(page.querySelector('.official')).toBeNull();
    await click('.submit-area button');
    expect(page.querySelector('#viet-result')?.textContent).toContain('/ 4');
    expect(page.querySelector('[data-question="12"] .official')?.textContent).toContain('155 kg');
  });


  it('opens the 100-question math review, renders exact fractions without TeX, keeps page progress, and hides keys until submitting',async()=>{
    const {page,component,refresh,click}=await createPage(async()=>[]);
    component.changeSubject('subject:toán 5');await refresh();await click('.set-row[data-set-id="toan-5-on-tap-hki-100-cau"]');
    expect(page.querySelectorAll('.viet-question[data-question]')).toHaveLength(10);
    expect(page.querySelector('[data-question="3"] .exam-numerator')?.textContent).toBe('16');
    expect(page.querySelector('[data-question="3"] .exam-denominator')?.textContent).toBe('18');
    expect(page.querySelector('[data-question="3"]')?.textContent).not.toContain('\\frac');
    expect(page.querySelectorAll('.official')).toHaveLength(0);
    await click('[data-question="1"] .choice:nth-child(3) input');
    await click('.math-pagination [aria-label="Nhóm 2"]');
    expect(page.querySelector('[data-question="11"]')).not.toBeNull();
    await click('.back');await click('.set-row[data-set-id="toan-5-on-tap-hki-100-cau"]');
    expect(page.querySelector('[data-question="11"]')).not.toBeNull();
    await click('.math-pagination [aria-label="Nhóm 1"]');
    expect(page.querySelector<HTMLInputElement>('[data-question="1"] .choice:nth-child(3) input')?.checked).toBe(true);
    await click('.math-pagination [aria-label="Nhóm 8"]');
    expect(page.querySelector('[data-question="77"] .math-inline-blank')?.textContent).toBe('?');
    await click('[data-question="77"] .word-row:first-of-type .choice:first-child input');
    expect(page.querySelector('[data-question="77"] .math-inline-blank')?.textContent).toBe('>');
    await click('.math-pagination [aria-label="Nhóm 10"]');
    expect(page.querySelector('[data-question="100"]')).not.toBeNull();
    await click('.submit-area button');
    expect(page.querySelector('#viet-result')?.textContent).toContain('1,167 / 93');
    expect(page.querySelectorAll('.official')).toHaveLength(10);
    await click('#viet-result button');
    expect(page.querySelectorAll('.official')).toHaveLength(0);
    expect(page.querySelector<HTMLInputElement>('[data-question="1"] .choice:nth-child(3) input')?.checked).toBe(false);
  });
  it('opens Bác thợ gốm from the catalogue, keeps drafts, grades matching and hides self-review until submission', async () => {
    const {page,component,click,refresh}=await createPage(async()=>[]);
    component.changeSubject('subject:tiếng việt 5'); await refresh();
    const row='.set-row[data-set-id="tieng-viet-5-bac-tho-gom"]';
    await click(row);
    expect(page.querySelector('#active-set-title')?.textContent).toContain('Bác thợ gốm');
    expect(page.querySelectorAll('.viet-question[data-question]')).toHaveLength(12);
    expect(page.querySelector('.viet-reading-pane .passage-text')?.textContent).toContain('Giọt mồ hôi bay…');
    expect(page.querySelectorAll('.official')).toHaveLength(0);
    for(const [n,j] of [[1,1],[2,3],[3,2],[4,0],[5,1],[8,3],[9,2],[10,0]])
      await click('[data-question="'+n+'"] .choice:nth-child('+(j+1)+') input');
    const text='Nhịp điệu đều đặn, gợi vòng quay và sự chăm chỉ.';
    const input=page.querySelector<HTMLTextAreaElement>('#viet-answer-6')!;
    input.value=text;input.dispatchEvent(new Event('input'));await refresh();
    await click('[data-question="11"] [data-match-left="0"]');
    await click('[data-question="11"] [data-match-right="1"]');
    await click('[data-question="11"] [data-match-left="1"]');
    await click('[data-question="11"] [data-match-right="0"]');
    await click('.back'); await click(row);
    expect(page.querySelector<HTMLTextAreaElement>('#viet-answer-6')?.value).toBe(text);
    expect(page.querySelector<HTMLInputElement>('[data-question="1"] .choice:nth-child(2) input')?.checked).toBe(true);
    expect(page.querySelectorAll('.official')).toHaveLength(0);
    await click('.submit-area button');
    expect(page.querySelector('#viet-result')?.textContent).toContain('5 / 5 điểm trắc nghiệm');
    expect(page.querySelector('#viet-result')?.textContent).toContain('8 điểm');
    expect(page.querySelector<HTMLTextAreaElement>('#viet-answer-6')?.readOnly).toBe(true);
    expect(page.querySelector<HTMLTextAreaElement>('#viet-answer-6')?.value).toBe(text);
    expect(page.querySelector('[data-question="6"] .official')?.textContent).toContain('Chấp nhận diễn đạt tương đương');
    expect(page.querySelector('[data-question="11"] .official')?.textContent).toContain('1 – b; 2 – a.');
    await click('#viet-result button');
    expect(page.querySelectorAll('.official')).toHaveLength(0);
    expect(page.querySelector<HTMLTextAreaElement>('#viet-answer-6')?.value).toBe('');
    await click('[data-question="1"] .choice:nth-child(2) input');
    await click('[data-question="11"] [data-match-left="0"]');
    await click('[data-question="11"] [data-match-right="1"]');
    await click('.submit-area button');
    expect(page.querySelector('#viet-result')?.textContent).toContain('1 / 5 điểm trắc nghiệm');
  });

  it('supports math tools on every actual written Math 5 answer, preserves draft/prose and score on submit and retry',async()=>{
    const {page,click,refresh}=await createPage(async()=>[]);
    await click('.set-row[data-set-id="toan-5-de-thi-thu-cuoi-hoc-ki-1-02"]');
    expect(page.querySelectorAll('app-math-answer')).toHaveLength(4);
    expect(page.querySelectorAll('app-math-answer .math-editor')).toHaveLength(4);
    const input9=page.querySelector<HTMLElement>('#viet-answer-9')!;
    const input10=page.querySelector<HTMLElement>('#viet-answer-10')!;
    const fill=async(field:HTMLElement,value:string)=>{field.textContent=value;field.dispatchEvent(new Event('input'));await refresh();};
    const text='  14,5\n+  2,5\n  17,0\nKết quả: ';
    await fill(input9,text);input9.focus();const sel=input9.ownerDocument.getSelection()!,r=input9.ownerDocument.createRange();r.selectNodeContents(input9);r.collapse(false);sel.removeAllRanges();sel.addRange(r);
    await click('[data-question="9"] .math-special:nth-last-child(1)');
    const b=page.querySelectorAll<HTMLInputElement>('[data-question="9"] .math-builder input');
    for(const [i,v] of ['2','1','3'].entries()){b[i].value=v;b[i].dispatchEvent(new Event('input'));await refresh();}
    await click('[data-question="9"] .math-insert');
    expect(readMathEditor(input9)).toBe(text+'2 1/3');
    expect(page.querySelector('[data-question="9"] .math-whole')?.textContent).toBe('2');
    expect(page.querySelector('[data-question="9"] .math-numerator')?.textContent).toBe('1');
    await fill(input10,'5,6 × 2 = 11,2 m²');
    expect(readMathEditor(input9)).toBe(text+'2 1/3');
    await click('.back');await click('.set-row[data-set-id="toan-5-de-thi-thu-cuoi-hoc-ki-1-02"]');
    expect(readMathEditor(page.querySelector<HTMLElement>('#viet-answer-9')!)).toBe(text+'2 1/3');
    expect(readMathEditor(page.querySelector<HTMLElement>('#viet-answer-10')!)).toBe('5,6 × 2 = 11,2 m²');
    await click('.submit-area button');
    expect(page.querySelector('#viet-result')?.textContent).toContain('0 / 4 điểm trắc nghiệm');
    expect(page.querySelectorAll('app-math-answer .math-editor[contenteditable="false"]')).toHaveLength(4);
    expect(page.querySelector('.math-toolbar')).toBeNull();
    expect(page.querySelector('[data-question="9"] .math-whole')?.textContent).toBe('2');
    await click('#viet-result button');
    expect(readMathEditor(page.querySelector<HTMLElement>('#viet-answer-9')!)).toBe('');
    expect(page.querySelector('.math-preview')).toBeNull();
    await click('.back');await click('.set-row[data-set-id="tieng-viet-5-bac-tho-gom"]');
    expect(page.querySelector('app-math-answer')).toBeNull();
    expect(page.querySelectorAll('.viet-speech-button')).toHaveLength(2);
  });

  it('plays the exact Mỹ Duyên reading from both controls, safely stops/restarts and cancels on leaving',async()=>{
    const played:FakeAudio[]=[];
    let stopped=0;
    const originalAudio=Object.getOwnPropertyDescriptor(window,'Audio');
    class FakeAudio {
      src='';preload='';defaultPlaybackRate=1;playbackRate=1;preservesPitch=false;
      onplaying:(()=>void)|null=null;onwaiting:(()=>void)|null=null;onended:(()=>void)|null=null;onerror:(()=>void)|null=null;
      play(){played.push(this);this.onplaying?.();return Promise.resolve();}
      pause(){stopped++;}
      removeAttribute(name:string){if(name==='src')this.src='';}
      load(){}
    }
    Object.defineProperty(window,'Audio',{configurable:true,value:FakeAudio});
    try{
      const {page,click,refresh}=await createPage(async()=>[]);
      await click('.set-row[data-set-id="tieng-viet-5-bac-tho-gom"]');
      expect(page.querySelectorAll('.viet-speech-button')).toHaveLength(2);
      const first='.viet-reading-pane .viet-speech-button',second='.viet-reader-dialog .viet-speech-button';
      await click(first);
      expect(played[0].src).toBe('/assets/reading-my-duyen/tieng-viet-5-bac-tho-gom.mp3');
      expect(played[0].defaultPlaybackRate).toBe(1.1);expect(played[0].playbackRate).toBe(1.1);expect(played[0].preservesPitch).toBe(true);
      expect(page.querySelector(first)?.getAttribute('aria-label')).toBe('Dừng đọc');
      expect(page.querySelector(second)?.getAttribute('aria-label')).toBe('Dừng đọc');
      expect(page.querySelector('.viet-speech-voice')).toBeNull();expect(page.querySelector(first)?.textContent?.trim()).toBe('');
      const stale=played[0].onended;
      await click(second);expect(stopped).toBe(1);stale?.();await refresh();
      expect(played).toHaveLength(1);expect(played[0].src).toBe('');
      expect(page.querySelector(first)?.getAttribute('aria-label')).toBe('Đọc thành tiếng');
      await click(first);expect(played[1].playbackRate).toBe(1.1);played[1].onended?.();await refresh();
      expect(page.querySelector('.viet-reading-pane .viet-speech-status')?.textContent).toContain('Đã đọc hết bài');
      await click(first);played[2].onerror?.();await refresh();
      expect(page.querySelector('.viet-reading-pane .viet-speech-status')?.textContent).toContain('Không phát được bản đọc');
      await click(first);await click('.back');
      expect(stopped).toBe(4);
      await click('.set-row[data-set-id="toan-5-de-thi-thu-cuoi-hoc-ki-1-02"]');
      expect(page.querySelectorAll('.viet-speech-button')).toHaveLength(0);
    }finally{
      if(originalAudio)Object.defineProperty(window,'Audio',originalAudio);else Reflect.deleteProperty(window,'Audio');
    }
  });

  it('keeps the reading shortcut outside the layout and preserves the non-reading sheet', async()=>{
    const {page,click}=await createPage(async()=>[]);
    await click('.set-row[data-set-id="tieng-viet-5-gom-co-song-dong-nai"]');
    const layout=page.querySelector('.viet-reader-layout')!;
    const floating=page.querySelector('.viet-reader-float')!;
    expect(layout.contains(floating)).toBe(false);
    expect(floating.querySelector('.viet-reader-trigger')?.getAttribute('aria-controls')).toBe('viet-reader-dialog');
    expect(page.querySelector('dialog#viet-reader-dialog')).not.toBeNull();
    expect(layout.querySelectorAll(':scope > section')).toHaveLength(2);
    await click('.back');await click('.set-row[data-set-id="toan-5-de-thi-thu-cuoi-hoc-ki-1-02"]');
    expect(page.querySelector('.viet-reader-layout.no-reading')).not.toBeNull();
    expect(page.querySelector('.viet-reader-float')).toBeNull();
  });

  it('navigates Sự tích cây lúa, selects multiple answers and grades unordered blanks and ranked rows', async()=>{
    const {page,click,refresh}=await createPage(async()=>[]);
    await click('.set-row[data-set-id="tieng-viet-5-su-tich-cay-lua"]');
    expect(page.querySelectorAll('.viet-question[data-question]')).toHaveLength(12);
    const fill=async(id:string,value:string)=>{const field=page.querySelector<HTMLInputElement>(id)!;field.value=value;field.dispatchEvent(new Event('input'));await refresh();};
    await fill('#viet-row-1-0','củ sắn');await fill('#viet-row-1-1','khoai');
    const order=async(item:number)=>{page.querySelector<HTMLElement>('[data-order-question="3"][data-order-item="'+item+'"]')!.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp',bubbles:true}));await refresh();};
    await order(1);await order(3);await order(3);
    expect([...page.querySelectorAll('[data-order-question="3"]')].map(x=>x.getAttribute('data-order-item'))).toEqual(['1','3','0','2']);
    for(const option of [1,4,2])await click('[data-question="6"] .choice:nth-child('+option+') input');
    expect(page.querySelectorAll('[data-question="6"] input:checked')).toHaveLength(3);
    await click('[data-question="6"] .choice:nth-child(2) input');
    expect(page.querySelectorAll('[data-question="6"] input:checked')).toHaveLength(2);
    await click('[data-question="6"] .choice:nth-child(2) input');
    expect(page.querySelectorAll('.official')).toHaveLength(0);
    await click('.submit-area button');
    expect(page.querySelector('#viet-result')?.textContent).toContain('1,5 / 5,5 điểm trắc nghiệm');
    expect(page.querySelectorAll('[data-question="1"] .row-feedback.correct')).toHaveLength(2);
    expect(page.querySelectorAll('[data-question="6"] .choice.correct')).toHaveLength(2);
    expect(page.querySelectorAll('[data-question="6"] .choice.wrong')).toHaveLength(1);
    await click('#viet-result button');
    expect(page.querySelectorAll('[data-question="6"] input:checked')).toHaveLength(0);
  });
  it('opens Gốm cổ sông Đồng Nai, grades grouped digits, one-point single and exact matching', async()=>{
    const {page,click,refresh}=await createPage(async()=>[]);
    await click('.set-row[data-set-id="tieng-viet-5-gom-co-song-dong-nai"]');
    expect(page.querySelectorAll('.viet-question[data-question]')).toHaveLength(12);
    const fill=async(id:string,value:string)=>{const field=page.querySelector<HTMLInputElement>(id)!;field.value=value;field.dispatchEvent(new Event('input'));await refresh();};
    await fill('#viet-row-3-0','1141');await fill('#viet-row-3-1','1.090');
    await fill('#viet-row-8-0','Chúng em');
    await click('[data-question="2"] [data-match-left="0"]');await click('[data-question="2"] [data-match-right="1"]');
    await click('[data-question="2"] [data-match-left="1"]');await click('[data-question="2"] [data-match-right="0"]');
    await click('[data-question="5"] .choice:nth-child(1) input');
    await click('.submit-area button');
    expect(page.querySelector('#viet-result')?.textContent).toContain('2,5 / 6 điểm trắc nghiệm');
    expect(page.querySelector('[data-question="12"] .official')?.textContent).toContain('Không dùng “cổ”');
  });

  it('keeps curriculum filters and resets dependent filters when changing subject', async () => {
    const q = { ...base, grade: '10', chapter: 'Chương 1', topic: 'Bài 1' };
    const { page, component, select, click, refresh } = await createPage(async () => [makeSet('geo', 'Địa lí Việt Nam', 10, [q])]);
    component.changeSubject('subject:địa lí'); await refresh();
    await select('app-curriculum-filter select:nth-of-type(1)', '10');
    await select('app-curriculum-filter label:nth-of-type(2) select', 'Chương 1');
    await select('app-curriculum-filter label:nth-of-type(3) select', 'Bài 1');
    await click('.set-row:not([data-set-id^="tieng-viet-5-"]):not([data-set-id^="toan-5-"])'); expect(component.activeSet()?.id).toBe('geo');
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
    expect(page.querySelectorAll('.set-list li')).toHaveLength(80);
    expect(page.querySelector('.set-count')?.textContent).toContain('80 bộ');
    expect(page.querySelector('input[type="search"], #review-query, app-catalog-header')).toBeNull();
    expect(page.querySelector('.question-card')).toBeNull();
    await click('.set-row[data-set-id="geo-39"]');
    expect(page.querySelectorAll('.question-card')).toHaveLength(1);
    await click('.back');
    expect(page.querySelectorAll('.set-list li')).toHaveLength(80);
    expect(document.activeElement).toBe(page.querySelector('.set-row[data-set-id="geo-39"]'));
  });

  it('honors an existing region deep link without exposing a search box', async () => {
    const sets = [
      { ...makeSet('tri-an', 'Địa danh thứ nhất', 10), regionIds: ['tri-an'] },
      { ...makeSet('tan-binh', 'Địa danh thứ hai', 20), regionIds: ['tan-binh'] },
    ];
    const { page, component, refresh } = await createPage(async () => sets, 'tri-an');
    expect(component.regionFilter.value()).toBe('tri-an');
    expect(component.filteredSets().map(set => set.id)).toEqual(['tieng-viet-5-binh-minh-tri-an', 'tri-an']);
    expect(page.querySelectorAll('.set-row')).toHaveLength(2);
    // Generic region search legitimately includes the new passage about that location;
    // selecting Geography must preserve the previous exact result and exclude Vietnamese.
    component.changeSubject('subject:địa lí'); await refresh();
    expect(component.filteredSets().map(set => set.id)).toEqual(['tri-an']);
    expect(page.querySelectorAll('.set-row')).toHaveLength(1);
    component.changeSubject('subject:tiếng việt 5'); await refresh();
    expect(component.filteredSets().map(set => set.id)).toEqual(['tieng-viet-5-binh-minh-tri-an']);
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
    const { page, component, refresh } = await createPage(async () => sets);
    component.changeSubject('subject:địa lí'); await refresh();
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

  it('allows keyboard users to reach C before grading, without changing checkbox behavior', async () => {
    const { page, click, refresh } = await createPage(async () => []);
    await click('.demo-button');
    const inputs = page.querySelectorAll<HTMLInputElement>('.option input');
    const key = (code: string) => document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key: code, bubbles: true, cancelable: true }));
    inputs[0].focus();
    expect(key('ArrowDown')).toBe(false);
    expect(document.activeElement).toBe(inputs[1]);
    expect(key('ArrowRight')).toBe(false);
    expect(document.activeElement).toBe(inputs[2]);
    expect(page.querySelector('.feedback,input:checked')).toBeNull();
    expect(key('Enter')).toBe(false);
    await refresh();
    expect(inputs[2].checked).toBe(true);
    expect(document.activeElement).toBe(page.querySelector('#review-feedback'));
    await click('.submit-next');
    const box = page.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    box.focus();
    expect(key('ArrowDown')).toBe(true);
    expect(key('Enter')).toBe(true);
    expect(box.checked).toBe(false);
  });

  it('counts skipped questions and does not grade essays', async () => {
    const essay: LearningQuestion = { id: 'essay', type: 'essay', prompt: 'Giải thích', options: [], answers: ['Đáp án chuẩn\nGiải thích.'], explanation: '', context: 'Bảng số liệu' };
    const set = makeSet('mixed', 'Địa lí 10', 1, [base, { ...base, id: 'skip' }, essay, { ...essay, id: 'skip-essay' }]);
    const { page, component, click, refresh } = await createPage(async () => [set]);
    await click('.set-row:not([data-set-id^="tieng-viet-5-"]):not([data-set-id^="toan-5-"])');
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

  it('checks the map and each group position, keeps partial answers, then clears both on retry', async () => {
    const grid = { ...base, type: 'grid' as const, prompt: 'Chọn ô giữa', options: 'ABCDEFGHI'.split(''), answers: ['E'] };
    const group = { ...base, id: 'q2', type: 'group' as const, options: ['Lẻ', 'Chẵn', '1', '2', '3'], answers: ['Lẻ','Chẵn','Lẻ'] };
    const { page, click, component, refresh } = await createPage(async () => [makeSet('qset', 'Sơ đồ', 1, [grid, group])]);
    await click('.set-row:not([data-set-id^="tieng-viet-5-"]):not([data-set-id^="toan-5-"])');
    await click('.mini-map button:nth-child(5)');
    expect(page.querySelector('.feedback')).toBeNull();
    await click('.check-answer');
    expect(page.querySelector('.feedback.correct')).not.toBeNull();
    await click('.submit-next');
    const buttons = () => page.querySelectorAll<HTMLButtonElement>('.sort-item button');
    buttons()[1].click(); await refresh();
    expect(component.score().unanswered).toBe(1);
    expect(page.querySelector<HTMLButtonElement>('.check-answer')?.disabled).toBe(true);
    await click('.prev-question'); await click('.submit-next');
    expect(buttons()[1].getAttribute('aria-pressed')).toBe('true');
    buttons()[2].click(); buttons()[4].click(); await refresh();
    await click('.check-answer');
    expect(page.querySelectorAll('.sort-item .missed')).toHaveLength(2);
    expect([...buttons()].every(b => b.disabled)).toBe(true);
    await click('.submit');
    expect(component.score()).toMatchObject({ total: 2, correct: 1, unanswered: 0 });
    await click('.result .submit');
    expect(component.score().unanswered).toBe(2);
    expect(page.querySelector('[aria-pressed="true"].map-key,.question-card [aria-pressed="true"]')).toBeNull();
  });
});
