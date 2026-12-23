import { fonts } from '@theme/fonts';
import '@theme/tokens.css';
import { builtThemeId } from '@/themes/built-theme';
import { EnsureThemeAttribute } from './ensure-theme-attribute';
import { ThemeScript } from './theme-script';
import { themeFontCss } from '@/themes/theme-font-css';

// Fixed for the image, like the theme itself: computed once, not per request.
const fontCss = themeFontCss(builtThemeId, fonts);

/**
 * Theme marker for routes that render outside the `(public)` layout: the 404 and the
 * error boundary. That layout is what normally sets the marker and loads the theme's
 * tokens, and it needs the installation request — the very thing that may have failed
 * on these pages. The marker is all `storefrontScope` needs to apply tokens and fonts,
 * so no installation data is read here. `data-storefront-fallback` lets a theme's
 * tokens.css style these pages apart from its storefront (compact's 404 button).
 *
 * `withThemeScript` is for server-rendered pages only (the 404): React 19 refuses to run
 * a <script> rendered on the client, so the error boundary relies on EnsureThemeAttribute.
 */
export function StorefrontFallback({
  children,
  withThemeScript = false,
}: {
  children: React.ReactNode;
  withThemeScript?: boolean;
}) {
  return (
    <div data-storefront-theme={builtThemeId} data-storefront-fallback="">
      {/* Sets data-theme in the served HTML even when the head script did not run. */}
      {withThemeScript ? <ThemeScript /> : null}
      <EnsureThemeAttribute />
      {fontCss ? <style dangerouslySetInnerHTML={{ __html: fontCss }} /> : null}
      {children}
    </div>
  );
}
