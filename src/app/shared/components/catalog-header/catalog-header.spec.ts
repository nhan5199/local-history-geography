import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { CatalogHeader, matchesCatalogTitle } from './catalog-header';

describe('catalog title search', () => {
  it('matches partial Vietnamese words with or without accents and flexible whitespace', () => {
    expect(matchesCatalogTitle('Đồng Nai quê hương em', '  que    ĐỒNG ')).toBe(true);
    expect(matchesCatalogTitle('Đồng Nai', 'dong xyz')).toBe(false);
    expect(matchesCatalogTitle('Cù lao Phố', '  ')).toBe(true);
  });

  it('keeps internal controls usable and dismisses the popup on focus leaving without stealing focus', () => {
    const fixture = TestBed.createComponent(CatalogHeader);
    fixture.componentRef.setInput('pageId', 'books');
    fixture.componentRef.setInput('title', 'Tủ sách');
    fixture.componentRef.setInput('artwork', '/illustrations/books.svg');
    fixture.componentRef.setInput('query', 'Nai');
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const toggle = host.querySelector<HTMLButtonElement>('.toggle')!;
    const input = host.querySelector<HTMLInputElement>('input')!;
    const clear = host.querySelector<HTMLButtonElement>('.popup button')!;
    const outside = document.createElement('button');
    document.body.append(outside);
    try {
      toggle.click();
      fixture.detectChanges();
      input.focus();
      clear.focus();
      fixture.detectChanges();
      expect(toggle.getAttribute('aria-expanded')).toBe('true');
      outside.focus();
      fixture.detectChanges();
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      expect(host.querySelector<HTMLElement>('.popup')!.hidden).toBe(true);
      expect(document.activeElement).toBe(outside);
      expect(fixture.componentInstance.query()).toBe('Nai');
    } finally {
      outside.remove();
    }
  });
});
