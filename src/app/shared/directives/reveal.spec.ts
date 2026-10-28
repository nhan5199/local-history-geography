import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Reveal } from './reveal';

@Component({ imports: [Reveal], template: '<section appReveal><button>Explore</button></section>' })
class RevealHost {}

@Component({ imports: [Reveal], template: '<a href="#content" appReveal [revealDelay]="400">Explore</a>' })
class CardRevealHost {}

describe('Reveal progressive motion', () => {
  let intersection: IntersectionObserverCallback;
  let preferenceChanged: EventListener;
  const disconnect = vi.fn();
  const cancel = vi.fn();
  const animate = vi.fn(() => ({ cancel }) as unknown as Animation);
  const removePreferenceListener = vi.fn();
  const originalAnimate = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'animate');

  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback: IntersectionObserverCallback) { intersection = callback; }
      observe = vi.fn();
      disconnect = disconnect;
    });
    vi.stubGlobal('matchMedia', vi.fn(() => ({
      matches: false,
      addEventListener: (_type: string, listener: EventListener) => { preferenceChanged = listener; },
      removeEventListener: removePreferenceListener,
    })));
    Object.defineProperty(HTMLElement.prototype, 'animate', { configurable: true, value: animate });
    TestBed.configureTestingModule({ imports: [RevealHost] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
    if (originalAnimate) Object.defineProperty(HTMLElement.prototype, 'animate', originalAnimate);
    else Reflect.deleteProperty(HTMLElement.prototype, 'animate');
  });

  async function mount() {
    const fixture = TestBed.createComponent(RevealHost);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  function enter() {
    intersection([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
  }

  it('animates at intersection and cancels on keyboard focus and destruction', async () => {
    const fixture = await mount();
    expect(animate).not.toHaveBeenCalled();
    enter();
    expect(animate).toHaveBeenCalledOnce();
    fixture.nativeElement.querySelector('button').focus();
    expect(cancel).toHaveBeenCalledOnce();
    fixture.destroy();
    expect(disconnect).toHaveBeenCalled();
    expect(removePreferenceListener).toHaveBeenCalledWith('change', expect.any(Function));
  });

  it('does not animate when reduced motion is already requested', async () => {
    vi.mocked(window.matchMedia).mockReturnValue({
      ...window.matchMedia('(prefers-reduced-motion: reduce)'), matches: true,
    });
    const fixture = await mount();
    expect(animate).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('section').style.opacity).toBe('');
    expect(fixture.nativeElement.querySelector('button').textContent).toBe('Explore');
  });

  it('stops an active reveal when the motion preference changes', async () => {
    await mount();
    enter();
    preferenceChanged(new Event('change'));
    expect(cancel).toHaveBeenCalledOnce();
    expect(disconnect).toHaveBeenCalled();
  });

  it('keeps content available without IntersectionObserver support', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const fixture = await mount();
    expect(animate).not.toHaveBeenCalled();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.focus();
    expect(document.activeElement).toBe(button);
    expect(button.closest('section')!.style.opacity).toBe('');
  });

  it('gives interactive cards a shorter entrance, bounds stagger and cancels on focus', async () => {
    const fixture = TestBed.createComponent(CardRevealHost);
    await fixture.whenStable();
    enter();
    expect(animate).toHaveBeenCalledWith(
      [expect.objectContaining({ opacity: .55, translate: '0 14px', scale: '1', transform: 'none' }), expect.any(Object)],
      expect.objectContaining({ duration: 320, delay: 240, fill: 'backwards' }),
    );
    fixture.nativeElement.querySelector('a').focus();
    expect(cancel).toHaveBeenCalledOnce();
    expect(document.activeElement?.textContent).toBe('Explore');
  });
});
