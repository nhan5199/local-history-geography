import { describe, expect, it } from 'vitest';
import { matchesCatalogTitle } from './catalog-header';

describe('catalog title search', () => {
  it('matches partial Vietnamese words with or without accents and flexible whitespace', () => {
    expect(matchesCatalogTitle('Đồng Nai quê hương em', '  que    ĐỒNG ')).toBe(true);
    expect(matchesCatalogTitle('Đồng Nai', 'dong xyz')).toBe(false);
    expect(matchesCatalogTitle('Cù lao Phố', '  ')).toBe(true);
  });
});
