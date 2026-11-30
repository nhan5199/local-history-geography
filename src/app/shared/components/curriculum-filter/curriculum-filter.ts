import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import type { LearningQuestion } from '../../../core/firebase/question.models';
import { curriculumOptions, matchesCurriculum } from '../../../core/firebase/question-curriculum';

@Component({
  selector: 'app-curriculum-filter',
  template: `
    @if (grades().length || chapters().length || topics().length) {
      <div class="curriculum-filter" role="group" aria-label="Lọc lớp, chương và chủ đề">
        <label>Lớp<select [disabled]="disabled()" (change)="changeGrade($any($event.target).value)">
          <option value="" [selected]="!grade()">Tất cả lớp</option>
          @for (item of grades(); track item) { <option [value]="item" [selected]="item === grade()">{{ item }}</option> }
        </select></label>
        <label>Chương<select [disabled]="disabled()" (change)="changeChapter($any($event.target).value)">
          <option value="" [selected]="!chapter()">Tất cả chương</option>
          @for (item of chapters(); track item) { <option [value]="item" [selected]="item === chapter()">{{ item }}</option> }
        </select></label>
        <label>Chủ đề / Bài<select [disabled]="disabled()" (change)="topic.set($any($event.target).value)">
          <option value="" [selected]="!topic()">Tất cả chủ đề</option>
          @for (item of topics(); track item) { <option [value]="item" [selected]="item === topic()">{{ item }}</option> }
        </select></label>
        @if (grade() || chapter() || topic()) { <button type="button" [disabled]="disabled()" (click)="reset()">Xóa lọc chương, chủ đề ×</button> }
      </div>
    }
  `,
  styles: `
    :host { display: block; }
    .curriculum-filter { display: flex; align-items: end; flex-wrap: wrap; gap: .8rem; margin: 1rem 0; }
    label { display: grid; gap: .4rem; font-weight: 800; flex: 1 1 220px; min-width: 0; }
    select { min-height: 48px; width: 100%; min-width: 0; border: 1px solid #819889; border-radius: 12px; padding: .6rem; background: white; color: #294e42; }
    button { min-height: 44px; border: 0; border-radius: 12px; padding: .6rem .9rem; background: var(--ui-sage); color: #294e42; font-weight: 800; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurriculumFilter {
  readonly questions = input.required<readonly LearningQuestion[]>();
  readonly disabled = input(false);
  readonly grade = model('');
  readonly chapter = model('');
  readonly topic = model('');
  readonly grades = computed(() => curriculumOptions(this.questions(), 'grade'));
  readonly chapters = computed(() => curriculumOptions(this.questions()
    .filter(question => matchesCurriculum(question, this.grade(), '', '')), 'chapter'));
  readonly topics = computed(() => curriculumOptions(this.questions()
    .filter(question => matchesCurriculum(question, this.grade(), this.chapter(), '')), 'topic'));

  changeGrade(value: string): void { this.topic.set(''); this.chapter.set(''); this.grade.set(value); }
  changeChapter(value: string): void { this.topic.set(''); this.chapter.set(value); }
  reset(): void { this.topic.set(''); this.chapter.set(''); this.grade.set(''); }
}
