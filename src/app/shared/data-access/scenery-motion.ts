import { Injectable, signal } from '@angular/core';

/** Keep the learner's pause preference when a page replaces its scenery. */
@Injectable({ providedIn: 'root' })
export class SceneryMotion {
  readonly motionPaused = signal(false);
  readonly reducedMotion = signal(false);

  toggleMotion(): void {
    if (!this.reducedMotion()) this.motionPaused.update(value => !value);
  }
}
