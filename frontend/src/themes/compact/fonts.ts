import { Manrope, Playfair_Display } from 'next/font/google';
import type { ThemeFonts } from '../contract';

// Both families ship a Cyrillic subset that covers Ukrainian (ґ, є, і, ї).
const sans = Manrope({ subsets: ['latin', 'cyrillic'], display: 'swap' });
const display = Playfair_Display({ subsets: ['latin', 'cyrillic'], display: 'swap' });

export const fonts = { sans, display } as const satisfies ThemeFonts;
