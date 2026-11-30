import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import type { LearningQuestion } from '../../../core/firebase/question.models';
import { subjectOptions } from '../../../core/firebase/question-subjects';

@Component({
  selector: 'app-subject-filter',
  template: `
    <div class="subject-filter">
      <label>Môn học
        <select (change)="value.set($any($event.target).value)">
          <option value="" [selected]="!value()">Tất cả môn học</option>
          @for (subject of options(); track subject.value) {
            <option [value]="subject.value" [selected]="subject.value === value()">{{ subject.label }}</option>
          }
        </select>
      </label>
      @if (value()) { <button type="button" (click)="value.set('')">Xóa lọc môn học ×</button> }
    </div>
  `,
  styles: `
    :host { display: block; margin: 1rem 0; }
    .subject-filter { display: flex; align-items: end; flex-wrap: wrap; gap: .8rem; padding: 1rem 1.25rem; border: 1px solid var(--ui-line); border-radius: 22px; background: var(--ui-surface); }
    label { display: grid; gap: .4rem; font-weight: 800; flex: 1 1 240px; min-width: 0; }
    select { min-height: 48px; width: 100%; max-width: 100%; border: 1px solid #819889; border-radius: 12px; padding: .6rem .85rem; background: white; color: #294e42; }
    button { min-height: 44px; border: 0; border-radius: 12px; padding: .6rem .9rem; background: var(--ui-sage); color: #294e42; font-weight: 800; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubjectFilter {
  readonly questions = input.required<readonly LearningQuestion[]>();
  readonly value = model('');
  readonly options = computed(() => subjectOptions(this.questions()));
}
