import { builtThemeDefaultMode } from '@/themes/built-theme';
import type { ColourMode } from '@/themes/contract';
import { ADMIN_PATH_PREFIX } from './admin-path';
import { THEME_STORAGE_KEY } from '@/lib/theme-storage';

export { THEME_STORAGE_KEY };

const ADMIN_DEFAULT_MODE: ColourMode = 'dark';

/**
 * Inline head script. A valid stored preference wins; otherwise the first-time visitor
 * gets the built theme's default mode (dark for the admin area), before first paint.
 */
export function themeInitScript(defaultMode: ColourMode): string {
  const storefront = JSON.stringify(defaultMode);
  const admin = JSON.stringify(ADMIN_DEFAULT_MODE);
  const prefix = JSON.stringify(ADMIN_PATH_PREFIX);
  return (
    `(function(){var d=${storefront};try{` +
    `var p=location.pathname;if(p===${prefix}||p.indexOf(${prefix}+'/')===0)d=${admin}}catch(e){}` +
    `try{var s=localStorage.getItem('${THEME_STORAGE_KEY}');` +
    `var t=(s==='light'||s==='dark')?s:d;` +
    `document.documentElement.setAttribute('data-theme',t)}catch(e){` +
    `document.documentElement.setAttribute('data-theme',d)}})()`
  );
}

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeInitScript(builtThemeDefaultMode) }} />;
}
