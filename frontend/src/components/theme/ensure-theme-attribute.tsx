'use client';

import { useLayoutEffect } from 'react';
import { builtThemeDefaultMode } from '@/themes/built-theme';
import type { ColourMode } from '@/themes/contract';
import { ADMIN_PATH_PREFIX } from './admin-path';
import { THEME_STORAGE_KEY } from './theme-storage';

/** Same decision as the head script (theme-script.tsx), for code that runs in the browser. */
export function resolveInitialMode(
  stored: string | null,
  pathname: string,
  defaultMode: ColourMode,
): ColourMode {
  if (stored === 'light' || stored === 'dark') return stored;
  const isAdmin = pathname === ADMIN_PATH_PREFIX || pathname.startsWith(`${ADMIN_PATH_PREFIX}/`);
  return isAdmin ? 'dark' : defaultMode;
}

function readStoredMode(): string | null {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * When an error replaces the page, React renders it in the browser and the inline head
 * script is not run again: without this the page would sit on the stylesheet's dark
 * fallback whatever the visitor stored. A `data-theme` already on <html> is left alone.
 */
export function EnsureThemeAttribute() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (root.hasAttribute('data-theme')) return;
    root.setAttribute(
      'data-theme',
      resolveInitialMode(readStoredMode(), location.pathname, builtThemeDefaultMode),
    );
  }, []);
  return null;
}
