import { Directive, ElementRef, NgZone, afterNextRender, inject, input, OnDestroy } from '@angular/core';

/** Progressive enhancement: content stays visible if motion or observers are unavailable. */
@Directive({ selector: '[appReveal]' })
export class Reveal implements OnDestroy {
  readonly revealDelay = input(0);
  private readonly element = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly zone = inject(NgZone);
  private observer?: IntersectionObserver;
  private preference?: MediaQueryList;
  private animation?: Animation;
  private stopped = false;
  private readonly stop = () => {
    this.stopped = true;
    this.animation?.cancel();
    this.observer?.disconnect();
  };

  constructor() {
    afterNextRender(() => this.zone.runOutsideAngular(() => {
      if (typeof IntersectionObserver === 'undefined' || !this.element.animate) return;
      this.preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
      if (this.preference?.matches) return;
      this.preference?.addEventListener('change', this.stop);
      this.element.addEventListener('focusin', this.stop);
      this.observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        this.observer?.disconnect();
        if (this.stopped || this.element.contains(document.activeElement) || this.preference?.matches) return;
        const isCard = this.element.matches('a, button');
        this.animation = this.element.animate(
          [{ opacity: isCard ? .55 : .08, translate: isCard ? '0 14px' : '0 36px', scale: isCard ? '1' : '.975', transform: isCard ? 'none' : 'perspective(1200px) rotateX(4deg)' },
            { opacity: 1, translate: '0 0', scale: '1', transform: 'perspective(1200px) rotateX(0)' }],
          { duration: isCard ? 320 : 680, delay: Math.min(240, Math.max(0, this.revealDelay())), easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards' },
        );
      }, { threshold: 0.06 });
      this.observer.observe(this.element);
    }));
  }

  ngOnDestroy(): void {
    this.stop();
    this.preference?.removeEventListener('change', this.stop);
    this.element.removeEventListener('focusin', this.stop);
  }
}
