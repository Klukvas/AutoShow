import { describe, expect, it } from 'vitest';
import {
  MIN_TEXT_CONTRAST,
  contrastRatio,
  readableForeground,
  relativeLuminance,
  type Rgb,
} from './contrast';

describe('contrastRatio', () => {
  it('is 21 for black on white and 1 for a colour on itself', () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
    expect(contrastRatio([46, 83, 230], [46, 83, 230])).toBe(1);
  });

  it('does not depend on the order', () => {
    expect(contrastRatio([10, 20, 30], [200, 210, 220])).toBe(
      contrastRatio([200, 210, 220], [10, 20, 30]),
    );
  });

  it('weighs green far above blue, as the eye does', () => {
    expect(relativeLuminance([0, 255, 0])).toBeGreaterThan(relativeLuminance([0, 0, 255]) * 5);
  });
});

describe('readableForeground', () => {
  it('keeps white on the default brand blue, so existing storefronts look the same', () => {
    expect(readableForeground([46, 83, 230])).toEqual([255, 255, 255]);
  });

  it('switches to dark ink on a light or yellow brand colour', () => {
    expect(readableForeground([255, 214, 0])).toEqual([17, 27, 35]);
    expect(readableForeground([224, 123, 112])).not.toEqual([255, 255, 255]);
  });

  // Same HSL lightness (50%), very different luminance: a lightness rule would treat them alike.
  it('tells apart colours of equal HSL lightness', () => {
    expect(readableForeground([0, 0, 255])).toEqual([255, 255, 255]);
    expect(readableForeground([0, 255, 0])).not.toEqual([255, 255, 255]);
  });

  it('reaches 4.5:1 on the brand colour itself across the whole colour cube', () => {
    const steps = [0, 51, 102, 153, 204, 255];
    const failures: string[] = [];
    for (const r of steps) {
      for (const g of steps) {
        for (const b of steps) {
          const background: Rgb = [r, g, b];
          const hover: Rgb = [Math.min(255, r + 20), Math.min(255, g + 20), Math.min(255, b + 20)];
          const ratio = contrastRatio(readableForeground(background, hover), background);
          if (ratio < MIN_TEXT_CONTRAST) failures.push(`${background}: ${ratio}`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('also reaches it on the hover colour when one candidate can', () => {
    // Dark brand blue with a slightly lighter hover: white passes on both.
    const chosen = readableForeground([35, 64, 192], [46, 83, 230]);
    expect(contrastRatio(chosen, [46, 83, 230])).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  });

  it('falls back to pure black or white when the ink would not reach 4.5:1', () => {
    // Mid-grey: white gives 3.9, ink gives about 4.4: neither passes, black does.
    const chosen = readableForeground([128, 128, 128]);
    expect(contrastRatio(chosen, [128, 128, 128])).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  });
});
