import { Component, DestroyRef, ElementRef, HostListener, afterNextRender, afterRenderEffect, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, NavigationStart, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { ProjectCompanion } from '../../features/companion/components/project-companion/project-companion';
import { ExplorerScene } from '../../features/lessons/components/explorer-scene/explorer-scene';
import { routeScenery } from '../../shared/data-access/page-scenery';
import { SITE_NAME } from '../../shared/site-name';
import { PublicAnalytics } from '../../core/analytics/public-analytics';

@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, ProjectCompanion, ExplorerScene],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss',
  host: { '[class.pointer-input]': 'pointerInput()' },
})
export class AppShell {
  protected readonly analytics = new PublicAnalytics(document, window);
  protected readonly analyticsChoice = signal(this.analytics.choice);
  protected readonly analyticsPage = signal(false);
  setAnalyticsChoice(choice: 'granted' | 'denied'): void {
    this.analytics.setChoice(choice);
    this.analyticsChoice.set(this.analytics.choice);
  }

  protected readonly siteName = SITE_NAME;
  readonly pointerInput = signal(false);
  protected readonly mobileMenuOpen = signal(false);
  readonly navOverflow = signal(false);
  readonly canScrollBack = signal(false);
  readonly canScrollForward = signal(false);
  readonly scrolledDown = signal(false);
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    const destroyRef = inject(DestroyRef);
    const observeAnalytics = (url: string) => {
      this.analytics.navigate(url);
      this.analyticsPage.set(this.analytics.enabled && this.analytics.currentPage !== null);
    };
    if (this.router.navigated) observeAnalytics(this.router.url);
    const analyticsSubscription = this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) this.analytics.startNavigation(event.url);
      if (event instanceof NavigationEnd) observeAnalytics(event.urlAfterRedirects);
    });
    destroyRef.onDestroy(() => analyticsSubscription.unsubscribe());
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
      const updateScroll = () => this.scrolledDown.set(window.scrollY > 400);
      updateScroll();
      window.addEventListener('scroll', updateScroll, { passive: true });
      destroyRef.onDestroy(() => {
        observer?.disconnect();
        window.removeEventListener('scroll', updateScroll);
      });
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

  scrollToTop(): void {
    this.element.querySelector<HTMLAnchorElement>('.brand')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0,
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  closeMobileMenu(restoreFocus = false): void {
    if (!this.mobileMenuOpen()) return;
    this.mobileMenuOpen.set(false);
    if (restoreFocus) this.element.querySelector<HTMLButtonElement>('.menu-toggle')?.focus();
  }

  @HostListener('document:pointerdown', ['$event'])
  onPointerInput(event: PointerEvent): void {
    this.pointerInput.set(true);
    if (event.target instanceof Element && !event.target.closest('.header-inner')) this.closeMobileMenu();
  }

  @HostListener('document:keydown', ['$event'])
  onKeyboardInput(event: KeyboardEvent): void {
    if (event.key === 'Tab') this.pointerInput.set(false);
    if (event.key === 'Escape') this.closeMobileMenu(true);
  }

  private readonly router = inject(Router);
  private readonly currentUrl = toSignal(this.router.events.pipe(
    filter((event): event is NavigationEnd => event instanceof NavigationEnd),
    map(event => event.urlAfterRedirects),
  ), { initialValue: this.router.url });
  readonly mainContentLink = computed(() => `${this.currentUrl().split('#')[0]}#main-content`);
  private readonly currentPath = computed(() => this.currentUrl().split(/[?#]/)[0]);
  readonly isMap = computed(() => this.currentPath() === '/');
  readonly isIntroduction = computed(() => this.currentPath() === '/about');
  readonly showScrollTop = computed(() => this.scrolledDown() && !this.isMap() &&
    !/^\/(panorama|books\/[^/?#]+)(?:[/?#]|$)/.test(this.currentPath()));
  readonly scenery = computed(() => routeScenery(this.currentUrl()));
  // The lesson helper must not cover page corners or immersive viewer controls.
  readonly showCompanion = computed(() => !/^\/(panorama|games|teacher|questions|books\/[^/?#]+)(?:[/?#]|$)/.test(this.currentUrl()));
}
