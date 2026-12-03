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
  it.each(sets)('$title: completes, grades and retries the actual questions', async set => {
    await TestBed.configureTestingModule({
      imports: [QuestionsPage],
      providers: [provideRouter([]), { provide: QuestionLibraryService, useValue: { list: async () => [set] } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(QuestionsPage);
    const page = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    page.querySelector<HTMLButtonElement>('.set-card')!.click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(page.querySelector('#active-set-title'));

    const cards = [...page.querySelectorAll<HTMLElement>('.question-card')];
    const objective = set.questions.filter(question => question.type !== 'essay');
    const essays = set.questions.filter(question => question.type === 'essay');
    expect(cards).toHaveLength(set.questions.length);
    const prompts = cards.map(card => card.querySelector('h3')!.textContent!.normalize('NFC').toLowerCase().replace(/\s+/gu, ' ').trim());
    expect(new Set(prompts).size).toBe(cards.length);
    expect(page.querySelector('.essay-reference,.feedback,.result')).toBeNull();

    const response = 'Em giải thích bằng kiến thức đã học.\nDòng thứ hai giữ nguyên dấu tiếng Việt.';
    for (const [index, question] of set.questions.entries()) {
      const card = cards[index];
      expect(card.querySelector('h3')!.textContent).toBe(question.prompt);
      if (question.context) expect(card.querySelector('pre')!.textContent).toBe(question.context);
      if (question.type === 'essay') {
        const textarea = card.querySelector('textarea')!;
        textarea.value = response;
        textarea.dispatchEvent(new Event('input'));
      } else {
        const labels = [...card.querySelectorAll<HTMLLabelElement>('.option')];
        const correct = labels.find(label => question.answers.includes(label.querySelector('span')!.textContent!))!;
        // Answers remain editable before the single submission.
        labels.find(label => label !== correct)!.querySelector('input')!.click();
        correct.querySelector('input')!.click();
      }
    }
    await fixture.whenStable();
    expect(page.querySelector('.essay-reference,.feedback,.result')).toBeNull();
    expect(page.querySelectorAll('.submit')).toHaveLength(1);
    page.querySelector<HTMLButtonElement>('.submit')!.click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(page.querySelector('#practice-result'));

    const result = page.querySelector('.result')!.textContent!;
    if (objective.length) expect(result).toContain(`${objective.length}/${objective.length} câu`);
    else expect(result).not.toContain('0/0');
    expect(result).not.toContain('chưa trả lời được tính');
    expect(page.querySelectorAll('.feedback.correct')).toHaveLength(objective.length);
    expect(page.querySelectorAll('.answer-wrong')).toHaveLength(0);
    expect(page.querySelectorAll('input:not(:disabled)')).toHaveLength(0);
    expect(page.querySelectorAll('.essay-reference')).toHaveLength(essays.length);
    for (const [index, question] of set.questions.entries()) {
      if (question.type !== 'essay') continue;
      expect(cards[index].querySelector('textarea')!.value).toBe(response);
      expect(cards[index].querySelector('textarea')!.readOnly).toBe(true);
      expect(cards[index].querySelector('.essay-reference p')!.textContent).toBe(question.answers[0]);
      expect(cards[index].querySelector('.feedback,.answer-wrong,.answer-correct')).toBeNull();
    }

    page.querySelector<HTMLButtonElement>('.submit')!.click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(page.querySelector('#active-set-title'));
    expect(page.querySelector('.essay-reference,.feedback,.result')).toBeNull();
    expect(page.querySelectorAll('input:checked,input:disabled')).toHaveLength(0);
    for (const textarea of page.querySelectorAll('textarea')) {
      expect(textarea.value).toBe('');
      expect(textarea.readOnly).toBe(false);
    }

    // Mix one wrong answer, one right answer and unanswered questions.
    let answered = 0;
    for (const [index, question] of set.questions.entries()) {
      if (question.type === 'essay' || answered >= 2) continue;
      const choice = [...cards[index].querySelectorAll<HTMLLabelElement>('.option')]
        .find(label => question.answers.includes(label.querySelector('span')!.textContent!) === (answered === 1))!;
      choice.querySelector('input')!.click();
      answered++;
    }
    page.querySelector<HTMLButtonElement>('.submit')!.click();
    await fixture.whenStable();
    const partial = page.querySelector('.result')!.textContent!;
    if (objective.length) expect(partial).toContain(`${answered > 1 ? 1 : 0}/${objective.length} câu`);
    if (objective.length > answered) expect(partial).toContain(`${objective.length - answered} câu chưa trả lời`);
    expect(page.querySelectorAll('.answer-wrong')).toHaveLength(answered ? 1 : 0);
    expect(page.querySelectorAll('.essay-comparison .hint')).toHaveLength(essays.length);
    expect(page.querySelectorAll('.essay-reference')).toHaveLength(essays.length);
  });
});
