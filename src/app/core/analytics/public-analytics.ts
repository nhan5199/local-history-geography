/** Public site GA4. Do not send question answers, accounts, identifiers or URL parameters. */
export const GA_ID = 'G-F44DJPTGZ2';
export const PRODUCTION_ORIGIN = 'https://giaoducdiaphuongdongnai.com';
export const CHOICE_KEY = 'dongnai-traffic-analytics-v1';
export type Choice = 'granted' | 'denied' | null;

export function publicPage(rawUrl: string): string | null {
  const path = rawUrl.split(/[?#]/, 1)[0].replace(/\/$/, '') || '/';
  if (['/', '/questions', '/games', '/books', '/panorama', '/about', '/lessons'].includes(path)) return path;
  if (/^\/regions\/[^/]+\/explore$/.test(path)) return '/regions/explore';
  if (/^\/regions\/[^/]+$/.test(path)) return '/regions/detail';
  if (/^\/books\/[^/]+$/.test(path)) return '/books/detail';
  if (/^\/lessons\/[^/]+$/.test(path)) return '/lessons/detail';
  return null;
}

type TagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
const DENIED = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
const GRANTED = { ...DENIED, analytics_storage: 'granted' };

export class PublicAnalytics {
  readonly enabled: boolean;
  choice: Choice = null;
  currentPage: string | null = null;
  private loaded = false;
  private lastPage: string | null = null;
  private previousRoute: string | null = null;
  private readonly browser: TagWindow;
  constructor(private readonly doc: Document, browser: Window) {
    this.browser = browser as TagWindow;
    this.enabled = browser.location.origin === PRODUCTION_ORIGIN;
    if (!this.enabled) return;
    try {
      const saved = browser.localStorage.getItem(CHOICE_KEY);
      if (saved === 'granted' || saved === 'denied') this.choice = saved;
    } catch { /* the page remains usable when browser storage is denied */ }
    this.disable(true);
  }
  private disable(disabled: boolean): void {
    (this.browser as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = disabled;
  }
  /** Suspend before any private or unrecognized navigation, including teacher tools. */
  startNavigation(url: string): void {
    if (this.enabled && !publicPage(url)) this.disable(true);
  }
  navigate(url: string): void {
    if (!this.enabled) return;
    const page = publicPage(url);
    const rawRoute = url.split(/[?#]/, 1)[0];
    const changed = rawRoute !== this.previousRoute;
    this.previousRoute = rawRoute;
    this.currentPage = page;
    if (!page) {
      this.disable(true);
      this.lastPage = null;
      return;
    }
    if (this.choice === 'granted') this.visit(changed);
  }
  setChoice(choice: Exclude<Choice, null>): void {
    if (!this.enabled) return;
    this.choice = choice;
    try { this.browser.localStorage.setItem(CHOICE_KEY, choice); } catch { /* session-only choice */ }
    if (choice === 'denied') {
      this.disable(true);
      if (this.loaded) this.browser.gtag?.('consent', 'update', DENIED);
      this.lastPage = null;
      // Remove this site's own analytics identifiers when a visitor opts out.
      for (const name of ['_ga', '_ga_F44DJPTGZ2']) {
        this.doc.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax; Secure`;
        this.doc.cookie = `${name}=; Max-Age=0; Path=/; Domain=giaoducdiaphuongdongnai.com; SameSite=Lax; Secure`;
      }
    } else if (this.currentPage) {
      this.visit(false);
    }
  }
  private visit(changed: boolean): void {
    if (!this.currentPage || this.choice !== 'granted') return;
    const page = this.currentPage;
    const location = PRODUCTION_ORIGIN + page;
    const referrer = this.lastPage ? PRODUCTION_ORIGIN + this.lastPage : '';
    this.disable(false);
    if (!this.loaded) {
      this.loaded = true;
      this.browser.dataLayer = this.browser.dataLayer || [];
      const layer = this.browser.dataLayer;
      this.browser.gtag = function(..._args: unknown[]) { layer.push(arguments); };
      const tag = this.browser.gtag;
      tag('consent', 'default', DENIED);
      tag('consent', 'update', GRANTED);
      tag('js', new Date());
      tag('config', GA_ID, {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        page_location: location, page_referrer: '', page_title: 'Giáo dục địa phương Đồng Nai',
        cookie_expires: 90 * 24 * 60 * 60, cookie_update: false,
      });
      const script = this.doc.createElement('script');
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
      this.doc.head.appendChild(script);
    }
    const tag = this.browser.gtag!;
    tag('consent', 'update', GRANTED);
    tag('set', { page_location: location, page_referrer: referrer, page_title: 'Giáo dục địa phương Đồng Nai' });
    if (changed || this.lastPage !== page) {
      tag('event', 'page_view', { send_to: GA_ID, page_location: location, page_referrer: referrer,
        page_title: 'Giáo dục địa phương Đồng Nai' });
      this.lastPage = page;
    }
  }
}
