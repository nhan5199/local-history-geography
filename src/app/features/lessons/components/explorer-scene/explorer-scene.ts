import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, computed, effect, inject, input, signal } from '@angular/core';
import { ExplorerWorld } from '../explorer-world/explorer-world';
import { SceneryMotion } from '../../../../shared/data-access/scenery-motion';
import { illustratedScenery, type PageScenery } from '../../../../shared/data-access/page-scenery';

@Component({
  selector: 'app-explorer-scene',
  imports: [ExplorerWorld],
  templateUrl: './explorer-scene.html',
  styleUrl: './explorer-scene.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExplorerScene {
  readonly suspended = input(false);
  readonly scenery = input<PageScenery | null>(null);
  private readonly motion = inject(SceneryMotion);
  readonly motionPaused = this.motion.motionPaused;
  readonly reducedMotion = this.motion.reducedMotion;
  private readonly failedImage = signal('');
  readonly imageUrl = computed(() => {
    const scenery = this.scenery();
    return scenery?.imageUrl === this.failedImage() ? illustratedScenery(scenery.id).imageUrl : scenery?.imageUrl;
  });
  private readonly pageVisible = signal(true);
  private readonly onScreen = signal(true);
  readonly paused = computed(() => this.motionPaused() || this.reducedMotion() || this.suspended() || !this.pageVisible() || !this.onScreen());
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly zone = inject(NgZone);
  private frame: number | null = null;
  private pointer: { x: number; y: number } | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    effect(() => { if (this.paused()) this.resetMotion(); });
    afterNextRender(() => this.zone.runOutsideAngular(() => {
      const listeners = new window.AbortController();
      const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
      const syncPreference = () => {
        this.reducedMotion.set(preference?.matches ?? false);
        if (this.paused()) this.resetMotion();
      };
      syncPreference();
      this.pageVisible.set(!document.hidden);
      const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
        this.onScreen.set(entries.some(entry => entry.isIntersecting));
      });
      observer?.observe(this.element);
      preference?.addEventListener?.('change', syncPreference);
      document.addEventListener('pointermove', event => {
        if (this.paused() || event.pointerType !== 'mouse' || window.innerWidth <= 800) return;
        this.pointer = { x: event.clientX, y: event.clientY };
        this.queueFrame();
      }, { passive: true, signal: listeners.signal });
      const resetPointer = () => { this.pointer = null; this.queueFrame(); };
      document.addEventListener('pointerleave', resetPointer, { signal: listeners.signal });
      document.addEventListener('focusin', resetPointer, { signal: listeners.signal });
      window.addEventListener('resize', resetPointer, { passive: true, signal: listeners.signal });
      window.addEventListener('scroll', () => this.queueFrame(), { passive: true, signal: listeners.signal });
      document.addEventListener('visibilitychange', () => {
        this.pageVisible.set(!document.hidden);
        if (this.paused()) this.resetMotion();
      }, { signal: listeners.signal });
      destroyRef.onDestroy(() => {
        listeners.abort();
        observer?.disconnect();
        preference?.removeEventListener?.('change', syncPreference);
        this.resetMotion();
      });
    }));
  }

  toggleMotion(): void {
    this.motion.toggleMotion();
    if (this.paused()) this.resetMotion();
  }

  useIllustration(): void { this.failedImage.set(this.scenery()?.imageUrl ?? ''); }

  private queueFrame(): void {
    if (this.frame !== null || this.paused()) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = null;
      if (this.paused()) return;
      const bounds = this.element.querySelector('.explorer')!.getBoundingClientRect();
      const lookX = this.pointer ? Math.max(-1, Math.min(1, (this.pointer.x - bounds.left) / Math.max(bounds.width, 1) * 2 - 1)) : 0;
      const lookY = this.pointer ? Math.max(-1, Math.min(1, (this.pointer.y - bounds.top) / Math.max(bounds.height, 1) * 2 - 1)) : 0;
      const depth = Math.max(0, Math.min(1, -bounds.top / Math.max(bounds.height * 2, 1)));
      this.element.style.setProperty('--look-x', String(lookX));
      this.element.style.setProperty('--look-y', String(lookY));
      this.element.style.setProperty('--scroll-depth', String(depth));
    });
  }

  private resetMotion(): void {
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.pointer = null;
    for (const property of ['--look-x', '--look-y', '--scroll-depth']) this.element.style.setProperty(property, '0');
  }

}
