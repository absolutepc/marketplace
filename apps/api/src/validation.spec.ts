import { containsForbiddenContent } from '@marketplace/shared';

describe('containsForbiddenContent', () => {
  it('detects alcohol keywords', () => {
    expect(containsForbiddenContent('Вино красное')).toBe(true);
  });

  it('detects adult keywords', () => {
    expect(containsForbiddenContent('Товар 18+')).toBe(true);
  });

  it('allows normal products', () => {
    expect(containsForbiddenContent('Смартфон Samsung')).toBe(false);
  });
});
