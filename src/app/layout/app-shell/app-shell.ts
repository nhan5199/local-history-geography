import { Component, DestroyRef, ElementRef, HostListener, afterNextRender, afterRenderEffect, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { ProjectCompanion } from '../../features/companion/components/project-companion/project-companion';
import { ExplorerScene } from '../../features/lessons/components/explorer-scene/explorer-scene';
import { routeScenery } from '../../shared/data-access/page-scenery';

@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, ProjectCompanion, ExplorerScene],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss',
  host: { '[class.pointer-input]': 'pointerInput()' },
})
export class AppShell {
  readonly pointerInput = signal(false);
  readonly navOverflow = signal(false);
  readonly canScrollBack = signal(false);
  readonly canScrollForward = signal(false);
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const header = this.element.querySelector<HTMLElement>('.site-header')!;
      const nav = this.element.querySelector<HTMLElement>('.main-nav')!;
      const measure = () => {
        this.element.style.setProperty('--header-clearance', `${header.getBoundingClientRect().height}px`);
        this.updateNavigation();
      };
      measure();
      const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
      observer?.observe(header);
      observer?.observe(nav);
      destroyRef.onDestroy(() => observer?.disconnect());
    });
    afterRenderEffect(() => {
      this.currentPath();
      const nav = this.element.querySelector<HTMLElement>('.main-nav');
      if (!nav) return;
      const active = nav.querySelector<HTMLElement>('a.active');
      // Change only the strip's horizontal position, never the page's scroll position.
      if (active) {
        nav.scrollLeft = active.offsetLeft - nav.clientWidth / 2 + active.offsetWidth / 2;
      } else {
        nav.scrollLeft = 0;
      }
      this.updateNavigation();
    });
  }

  updateNavigation(): void {
    const nav = this.element.querySelector<HTMLElement>('.main-nav');
    if (!nav) return;
    this.navOverflow.set(nav.scrollWidth > nav.clientWidth + 1);
    this.canScrollBack.set(nav.scrollLeft > 1);
    this.canScrollForward.set(nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 1);
  }

  scrollNavigation(direction: -1 | 1): void {
    const nav = this.element.querySelector<HTMLElement>('.main-nav');
    if (!nav) return;
    nav.scrollBy({
      left: direction * nav.clientWidth * .8,
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  @HostListener('document:pointerdown')
  onPointerInput(): void { this.pointerInput.set(true); }

  @HostListener('document:keydown', ['$event'])
  onKeyboardInput(event: KeyboardEvent): void {
    if (event.key === 'Tab') this.pointerInput.set(false);
  }

  private readonly router = inject(Router);
  private readonly currentUrl = toSignal(this.router.events.pipe(
    filter((event): event is NavigationEnd => event instanceof NavigationEnd),
    map(event => event.urlAfterRedirects),
  ), { initialValue: this.router.url });
  readonly mainContentLink = computed(() => `${this.currentUrl().split('#')[0]}#main-content`);
  private readonly currentPath = computed(() => this.currentUrl().split(/[?#]/)[0]);
  readonly isMap = computed(() => this.currentPath() === '/map');
  readonly isHome = computed(() => this.currentPath() === '/');
  readonly scenery = computed(() => routeScenery(this.currentUrl()));
  // The lesson helper must not cover page corners or immersive viewer controls.
  readonly showCompanion = computed(() => !/^\/(panorama|games|teacher|questions|books\/[^/?#]+)(?:[/?#]|$)/.test(this.currentUrl()));
}
