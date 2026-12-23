import * as bundledThemeModule from '@theme/id';
import { themeId as bundledThemeId } from '@theme/id';
import type { ColourMode } from './contract';

/**
 * The requested theme id, once the bundle is proven to contain that theme.
 * `requested` is what next.config.mjs validated and inlined; `bundled` is the id the
 * folder behind `@theme/*` reports about itself. They differ when a bundler ignores the
 * `@theme` rewrite of next.config.mjs (Turbopack does) and falls back to the tsconfig
 * path, i.e. the `current` folder — such a build would ship one design under another
 * design's name, so it must fail instead.
 */
export function verifiedThemeId(requested: string | undefined, bundled: string): string {
  if (!requested) {
    throw new Error('STOREFRONT_THEME was not inlined: build or run through next.config.mjs');
  }
  if (requested !== bundled) {
    throw new Error(
      `Storefront theme mismatch: STOREFRONT_THEME=${JSON.stringify(requested)} was requested, ` +
        `but the bundled theme folder identifies itself as ${JSON.stringify(bundled)} (@theme/id). ` +
        'Either the bundler ignored the @theme rewrite of next.config.mjs and fell back to ' +
        'src/themes/current/ (Turbopack does: build with webpack), or the id.ts of that ' +
        'folder does not name its folder.',
    );
  }
  return bundled;
}

/**
 * Id of the theme this image was built with. next.config.mjs validates
 * `STOREFRONT_THEME` and inlines it here at build time (`env`), so changing the
 * variable on a running server has no effect: the design needs a new build.
 * Evaluated when a route module loads, which `next build` does for every route.
 */
export const builtThemeId: string = verifiedThemeId(process.env.STOREFRONT_THEME, bundledThemeId);

/**
 * Colour mode a first-time visitor sees. A theme may export `defaultMode` from its
 * id.ts; anything else (no export, a typo, a wrong type) is the original dark default,
 * so a theme that says nothing renders exactly as before the export existed.
 */
export function resolveDefaultMode(exported: unknown): ColourMode {
  return exported === 'light' || exported === 'dark' ? exported : 'dark';
}

// Read through a loose view of the module: the export is optional, so no theme is
// required to declare it and TypeScript must not demand it.
const bundledOptionalExports = bundledThemeModule as unknown as { defaultMode?: unknown };

export const builtThemeDefaultMode: ColourMode = resolveDefaultMode(
  bundledOptionalExports.defaultMode,
);
