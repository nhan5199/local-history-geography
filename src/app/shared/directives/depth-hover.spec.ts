import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DepthHover } from './depth-hover';

@Component({ imports: [DepthHover], template: '<button appDepthHover>Khám phá</button>' })
class HoverHost {}

describe('pointer card depth', () => {
  let frame: FrameRequestCallback;
  const reduced = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() };
  const fine = { matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() };

  beforeEach(() => {
    reduced.matches = false;
    fine.matches = true;
    vi.stubGlobal('matchMedia', vi.fn((query: string) => query.includes('reduced-motion') ? reduced : fine));
    TestBed.configureTestingModule({ imports: [HoverHost] });
  });

  afterEach(() => { TestBed.resetTestingModule(); vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

  async function mount() {
    const fixture = TestBed.createComponent(HoverHost);
    await fixture.whenStable();
    // Count this directive's work after Angular's initial render has settled.
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => { frame = callback; return 91; });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 200, height: 200 } as DOMRect);
    return { fixture, button };
  }
  const move = (button: HTMLElement, type = 'mouse') => button.dispatchEvent(new PointerEvent('pointermove', { pointerType: type, clientX: 500, clientY: -20 }));

  it('batches the latest pointer input, bounds the tilt, and resets on keyboard focus', async () => {
    const { button } = await mount();
    move(button); move(button);
    expect(window.requestAnimationFrame).toHaveBeenCalledOnce();
    frame(0);
    expect(button.style.getPropertyValue('--tilt-x')).toBe('5.00deg');
    expect(button.style.getPropertyValue('--tilt-y')).toBe('7.00deg');
    expect(button.style.getPropertyValue('--shine-x')).toBe('100%');
    button.focus();
    expect(button.style.getPropertyValue('--tilt-x')).toBe('');
  });

  it('ignores touch, coarse pointers, disabled controls and reduced motion', async () => {
    const { button } = await mount();
    move(button, 'touch');
    fine.matches = false; move(button);
    fine.matches = true; button.disabled = true; move(button);
    button.disabled = false; reduced.matches = true; move(button);
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
    expect(button.style.getPropertyValue('--tilt-y')).toBe('');
  });

  it('cancels pending work for live preference changes and destruction', async () => {
    const { fixture, button } = await mount();
    move(button);
    const reset = reduced.addEventListener.mock.calls[0][1] as () => void;
    reset();
    expect(window.cancelAnimationFrame).toHaveBeenCalledWith(91);
    move(button);
    fixture.destroy();
    expect(reduced.removeEventListener).toHaveBeenCalledWith('change', reset);
    expect(fine.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function));
    const count = vi.mocked(window.requestAnimationFrame).mock.calls.length;
    move(button);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(count);
  });
});
