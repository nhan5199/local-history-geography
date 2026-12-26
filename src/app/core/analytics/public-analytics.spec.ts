import { CHOICE_KEY, GA_ID, PRODUCTION_ORIGIN, PublicAnalytics, publicPage } from './public-analytics';

function setup(origin = PRODUCTION_ORIGIN, saved: string | null = null) {
  const store = new Map<string, string>();
  if (saved) store.set(CHOICE_KEY, saved);
  const doc = document.implementation.createHTMLDocument();
  const browser = { location: { origin }, localStorage: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  }, dataLayer: [] as unknown[][] };
  const tracker = new PublicAnalytics(doc, browser as unknown as Window);
  const commands = () => browser.dataLayer.map(value => Array.from(value));
  const views = () => commands().filter(value => value[0] === 'event' && value[1] === 'page_view');
  const disabled = () => (browser as Record<string, unknown>)[`ga-disable-${GA_ID}`];
  return { doc, browser, tracker, store, commands, views, disabled };
}

describe('anonymous, optional public GA4', () => {
  it('restricts destinations and strips URL queries, hashes and identifiers', () => {
    expect(publicPage('/questions?answer=private#student')).toBe('/questions');
    expect(publicPage('/books/private-id?name=test')).toBe('/books/detail');
    expect(publicPage('/regions/id/explore#anything')).toBe('/regions/explore');
    expect(publicPage('/lessons/customer-id')).toBe('/lessons/detail');
    for (const url of ['/teacher', '/teacher/bank?secret=abc', '/unknown', '/questions/answer', '//other']) expect(publicPage(url)).toBeNull();
  });
  it('does not load or send anything outside the production domain', () => {
    for (const origin of ['http://localhost:4200', 'https://local-history-geography-three.vercel.app', 'https://example.com']) {
      const s = setup(origin, 'granted');
      s.tracker.navigate('/questions'); s.tracker.setChoice('granted');
      expect(s.tracker.enabled).toBe(false); expect(s.doc.scripts.length).toBe(0); expect(s.commands()).toEqual([]);
    }
  });
  it('does not load or send before consent or when declined; no access state depends on consent', () => {
    const s = setup();
    s.tracker.navigate('/questions');
    expect(s.tracker.currentPage).toBe('/questions');
    expect(s.doc.scripts.length).toBe(0);
    s.tracker.setChoice('denied'); s.tracker.navigate('/games');
    expect(s.store.get(CHOICE_KEY)).toBe('denied');
    expect(s.tracker.currentPage).toBe('/games');
    expect(s.doc.scripts.length).toBe(0); expect(s.commands()).toEqual([]);
  });
  it('loads once on approved public routes, disables automatic views and advertising, and records one sanitized initial view', () => {
    const s = setup();
    s.tracker.navigate('/questions?answer=secret#name'); s.tracker.setChoice('granted');
    expect(s.doc.scripts.length).toBe(1);
    expect(s.doc.scripts[0].src).toBe('https://www.googletagmanager.com/gtag/js?id=' + GA_ID);
    expect(s.doc.scripts[0].referrerPolicy).toBe('no-referrer');
    expect(s.commands().find(c => c[0] === 'config')?.[2]).toMatchObject({ send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    expect(s.commands()[0]).toMatchObject(['consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }]);
    expect(s.views()).toHaveLength(1);
    expect(s.views()[0][2]).toMatchObject({ page_location: PRODUCTION_ORIGIN + '/questions', page_referrer: '' });
    const json = JSON.stringify(s.commands());
    expect(json).not.toContain('secret'); expect(json).not.toContain('#name');
  });
  it('deduplicates repeat navigation and excludes draft or private URL data', () => {
    const s = setup(PRODUCTION_ORIGIN, 'granted');
    s.tracker.navigate('/questions?a=private');
    s.tracker.navigate('/questions?a=private2');
    s.tracker.navigate('/books/secret-book');
    s.tracker.navigate('/books/second-secret');
    s.tracker.navigate('/books/second-secret#different');
    expect(s.doc.scripts.length).toBe(1);
    expect(s.views()).toHaveLength(3);
    expect(JSON.stringify(s.commands())).not.toContain('secret');
    expect(JSON.stringify(s.commands())).not.toContain('private');
  });
  it('does not load on teacher initial route, disables before private navigation, resumes without leaking private data', () => {
    const s = setup(PRODUCTION_ORIGIN, 'granted');
    s.tracker.navigate('/teacher/bank?student=private');
    expect(s.doc.scripts.length).toBe(0);
    expect(s.disabled()).toBe(true);
    s.tracker.navigate('/questions');
    expect(s.disabled()).toBe(false);
    s.tracker.startNavigation('/teacher');
    expect(s.disabled()).toBe(true);
    s.tracker.navigate('/teacher?token=secret');
    expect(s.views()).toHaveLength(1);
    s.tracker.navigate('/games');
    expect(s.disabled()).toBe(false);
    expect(s.views()).toHaveLength(2); expect(s.views()[1][2]).toMatchObject({ page_referrer: '' });
    expect(JSON.stringify(s.commands())).not.toContain('teacher');
  });
  it('withdraws consent immediately and never sends further views unless reapproved', () => {
    const s = setup(PRODUCTION_ORIGIN, 'granted');
    s.tracker.navigate('/questions');
    s.tracker.setChoice('denied');
    expect(s.disabled()).toBe(true);
    s.tracker.navigate('/books');
    expect(s.views()).toHaveLength(1);
    s.tracker.setChoice('granted');
    expect(s.disabled()).toBe(false);
    expect(s.views()).toHaveLength(2);
    expect(s.doc.scripts.length).toBe(1);
  });
});
