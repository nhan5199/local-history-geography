import { DestroyRef, Directive, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';

/** Pointer-only depth: no idle loop, touch interception, or Angular state updates. */
@Directive({ selector: '[appDepthHover]' })
export class DepthHover {
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly zone = inject(NgZone);
  private frame: number | null = null;
  private pointer = { x: 0, y: 0 };

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => this.zone.runOutsideAngular(() => {
      const listeners = new window.AbortController();
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
      const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)');
      const reset = () => this.reset();
      this.element.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || reduced?.matches || !finePointer?.matches || this.element.matches(':disabled')) return;
        this.pointer = { x: event.clientX, y: event.clientY };
        if (this.frame !== null) return;
        this.frame = requestAnimationFrame(() => {
          this.frame = null;
          const bounds = this.element.getBoundingClientRect();
          const x = Math.max(-1, Math.min(1, (this.pointer.x - bounds.left) / Math.max(1, bounds.width) * 2 - 1));
          const y = Math.max(-1, Math.min(1, (this.pointer.y - bounds.top) / Math.max(1, bounds.height) * 2 - 1));
          this.element.style.setProperty('--tilt-x', `${(-y * 5).toFixed(2)}deg`);
          this.element.style.setProperty('--tilt-y', `${(x * 7).toFixed(2)}deg`);
          this.element.style.setProperty('--shine-x', `${(x + 1) * 50}%`);
          this.element.style.setProperty('--shine-y', `${(y + 1) * 50}%`);
        });
      }, { passive: true, signal: listeners.signal });
      this.element.addEventListener('pointerleave', reset, { signal: listeners.signal });
      this.element.addEventListener('focusin', reset, { signal: listeners.signal });
      reduced?.addEventListener?.('change', reset);
      finePointer?.addEventListener?.('change', reset);
      destroyRef.onDestroy(() => {
        listeners.abort();
        reduced?.removeEventListener?.('change', reset);
        finePointer?.removeEventListener?.('change', reset);
        this.reset();
      });
    }));
  }

  private reset(): void {
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
    for (const property of ['--tilt-x', '--tilt-y', '--shine-x', '--shine-y']) this.element.style.removeProperty(property);
  }
}
