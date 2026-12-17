import { withAlpha } from '../src/utils/color';

describe('color utilities', () => {
  it('converts 6-digit hex colors with opacity to rgba', () => {
    expect(withAlpha('#A25900', 0.1)).toBe('rgba(162, 89, 0, 0.1)');
    expect(withAlpha('#FFFFFF', 1)).toBe('rgba(255, 255, 255, 1)');
  });

  it('expands 3-digit hex colors and clamps opacity bounds', () => {
    expect(withAlpha('#000', 0.5)).toBe('rgba(0, 0, 0, 0.5)');
    expect(withAlpha('#FF0000', 2)).toBe('rgba(255, 0, 0, 1)');
    expect(withAlpha('#FF0000', -1)).toBe('rgba(255, 0, 0, 0)');
  });

  it('strips alpha channels from 8-digit hex and falls back on non-hex', () => {
    expect(withAlpha('#A25900FF', 0.25)).toBe('rgba(162, 89, 0, 0.25)');
    expect(withAlpha('red', 0.5)).toBe('red');
  });
});
