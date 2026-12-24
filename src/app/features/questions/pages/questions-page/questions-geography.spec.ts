import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import collection from '../../../../../../public/supplied-question-sets/geography10.json';
import { QuestionLibraryService, validateQuestionSet } from '../../../../core/firebase/question-library.service';
import { parseSuppliedQuestionSets } from '../../../../core/firebase/supplied-question-sets';
import { QuestionsPage } from './questions-page';

// Exercise the shipped source and the shape returned by Realtime Database,
// which omits empty options arrays, rather than a miniature invented quiz.
const previews = parseSuppliedQuestionSets(collection);
const byId = new Map(collection.questions.map(question => [question.id, question]));
// Reconstruct the originally published topic/chapter sets, including repeated
// questions under different source IDs. The current source package is clean.
const sets = collection.sets.map((set, index) => {
  const ids = set.kind === 'topic'
    ? collection.provenance.lessons.find(lesson => lesson.topic === set.topic)!.questionIds
    : set.kind === 'chapter'
      ? collection.questions.filter(question => question.chapter === set.chapter).map(question => question.id)
      : set.questionIds;
  const id = `questions-${index}`;
  const stored = JSON.parse(JSON.stringify({ ...previews[index], id, published: true,
    questions: ids.map(id => byId.get(id)!) }), (_key, value) =>
    Array.isArray(value) && value.length === 0 ? undefined : value);
  const validated = validateQuestionSet(id, stored, 'questions');
  if (!validated) throw new Error(`Invalid supplied set: ${set.id}`);
  return validated;
});

describe('All supplied Geography 10 tests', () => {
  it.each(sets)('$title: opens one actual question at a time, grades and retries', async set => {
    await TestBed.configureTestingModule({
      imports: [QuestionsPage],
      providers: [provideRouter([]), { provide: QuestionLibraryService, useValue: { list: async () => [set] } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(QuestionsPage);
    const page = fixture.nativeElement as HTMLElement;
    const flush = async () => { fixture.detectChanges(); await fixture.whenStable(); fixture.detectChanges(); };
    const click = async (selector: string) => { page.querySelector<HTMLButtonElement>(selector)!.click(); await flush(); };
    await flush();
    expect(page.querySelector('.question-card')).toBeNull();
    await click('.set-row[data-set-id="' + set.id + '"]');
    const objective = set.questions.filter(question => question.type !== 'essay');
    const essays = set.questions.filter(question => question.type === 'essay');
    const prompts = [];
    const response = 'Em giải thích bằng kiến thức đã học.\nDòng thứ hai giữ nguyên dấu tiếng Việt.';
    for (const [index, question] of set.questions.entries()) {
      expect(page.querySelectorAll('.question-card')).toHaveLength(1);
      const card = page.querySelector<HTMLElement>('.question-card')!;
      const prompt = card.querySelector('h3')!.textContent!;
      expect(prompt).toBe(question.prompt);
      prompts.push(prompt.normalize('NFC').toLowerCase().replace(/\s+/gu, ' ').trim());
      if (question.context) expect(card.querySelector('pre')!.textContent).toBe(question.context);
      if (question.type === 'essay') {
        const textarea = card.querySelector('textarea')!;
        textarea.value = response;
        textarea.dispatchEvent(new Event('input')); await flush();
        expect(page.querySelector('.essay-reference,.feedback')).toBeNull();
      } else {
        const labels = [...card.querySelectorAll<HTMLLabelElement>('.option')];
        const correct = labels.filter(label => question.answers.includes(label.querySelector('span')!.textContent!));
        expect(correct.length).toBeGreaterThan(0);
        for (const choice of correct) choice.querySelector('input')!.click();
        await flush();
        if (question.type === 'multiple') await click('.check-answer');
        expect(page.querySelector('.feedback.correct')).not.toBeNull();
      }
      if (index < set.questions.length - 1) await click('.submit-next');
    }
    expect(new Set(prompts).size).toBe(set.questions.length);
    expect(page.querySelector('.result')).toBeNull();
    await click('.submit');
    expect(document.activeElement).toBe(page.querySelector('#practice-result'));
    const result = page.querySelector('.result')!.textContent!;
    if (objective.length) expect(result).toContain(`${objective.length}/${objective.length} câu`);
    else expect(result).not.toContain('0/0');
    expect(result).not.toContain('chưa trả lời được tính');
    expect(page.querySelectorAll('.answer-wrong')).toHaveLength(0);
    if (essays.length) {
      const lastEssay = set.questions.map(q=>q.type).lastIndexOf('essay');
      for (let i = set.questions.length - 1; i > lastEssay; i--) await click('.prev-question');
      const textarea = page.querySelector<HTMLTextAreaElement>('textarea')!;
      expect(textarea.value).toBe(response);
      expect(textarea.readOnly).toBe(true);
      expect(page.querySelector('.essay-reference p')!.textContent).toBe(set.questions[lastEssay].answers[0]);
    }
    await click('.result .submit');
    expect(document.activeElement).toBe(page.querySelector('#active-set-title'));
    expect(page.querySelector('.essay-reference,.feedback,.result')).toBeNull();
    expect(page.querySelectorAll('input:checked,.option input:disabled')).toHaveLength(0);
    expect(page.querySelector('h3')!.textContent).toBe(set.questions[0].prompt);
  });
});
