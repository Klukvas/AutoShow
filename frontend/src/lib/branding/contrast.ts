/** WCAG 2.x contrast of normal text, the bar for text on a dealer's brand colour. */
export const MIN_TEXT_CONTRAST = 4.5;

export type Rgb = readonly [number, number, number];

const WHITE: Rgb = [255, 255, 255];
/** The storefront's dark ink (`--ink` of the light palette), preferred to pure black. */
const INK: Rgb = [17, 27, 35];
const BLACK: Rgb = [0, 0, 0];

function linearChannel(value: number): number {
  const srgb = value / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function relativeLuminance([r, g, b]: Rgb): number {
  return 0.2126 * linearChannel(r) + 0.7152 * linearChannel(g) + 0.0722 * linearChannel(b);
}

/** WCAG contrast ratio, 1 (identical) to 21 (black on white). */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const [light, dark] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const CANDIDATES = [WHITE, INK, BLACK];
const best = (candidates: readonly Rgb[], score: (candidate: Rgb) => number): Rgb =>
  candidates.reduce((top, next) => (score(next) > score(top) ? next : top));

/**
 * Text colour for something painted with the brand colour `base` and its hover colour:
 * white, else the storefront ink, else pure black. The base colour must reach 4.5:1 and
 * does, always (pure black or white does for any colour); a candidate that also reaches
 * it on `hover` comes first, otherwise the one reading best on hover wins, because a
 * brand pair that straddles mid-luminance has no single colour that passes on both.
 * Measured contrast, not HSL lightness: a saturated yellow and a saturated blue of the
 * same lightness differ a lot in luminance.
 */
export function readableForeground(base: Rgb, hover: Rgb = base): Rgb {
  const onBase = (candidate: Rgb) => contrastRatio(candidate, base);
  const onHover = (candidate: Rgb) => contrastRatio(candidate, hover);
  const readable = CANDIDATES.filter((candidate) => onBase(candidate) >= MIN_TEXT_CONTRAST);
  return (
    readable.find((candidate) => onHover(candidate) >= MIN_TEXT_CONTRAST) ??
    best(readable, onHover)
  );
}
