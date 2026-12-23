import { describe, expect, it } from 'vitest';
import { themeInitScript, THEME_STORAGE_KEY } from './theme-script';

type Mode = 'light' | 'dark';

/** Runs the head script against a fake document; returns the data-theme it set. */
function runScript(
  defaultMode: Mode,
  {
    stored,
    pathname = '/',
    storageThrows = false,
  }: {
    stored?: string | null;
    pathname?: string;
    storageThrows?: boolean;
  } = {},
): string | undefined {
  let applied: string | undefined;
  const localStorage = {
    getItem(key: string) {
      if (storageThrows) throw new Error('storage blocked');
      return key === THEME_STORAGE_KEY ? (stored ?? null) : null;
    },
  };
  const document = {
    documentElement: { setAttribute: (_name: string, value: string) => (applied = value) },
  };
  new Function('localStorage', 'document', 'location', themeInitScript(defaultMode))(
    localStorage,
    document,
    { pathname },
  );
  return applied;
}

describe('theme init script', () => {
  it.each<Mode>(['dark', 'light'])('uses the theme default %s on a first visit', (mode) => {
    expect(runScript(mode)).toBe(mode);
  });

  it.each<[Mode, Mode]>([
    ['dark', 'light'],
    ['light', 'dark'],
  ])('lets a stored preference win over a %s default', (defaultMode, stored) => {
    expect(runScript(defaultMode, { stored })).toBe(stored);
  });

  it.each(['sepia', '', 'null'])('ignores an invalid stored value (%j)', (stored) => {
    expect(runScript('light', { stored })).toBe('light');
  });

  it.each<Mode>(['dark', 'light'])('falls back to the default %s when storage throws', (mode) => {
    expect(runScript(mode, { storageThrows: true })).toBe(mode);
  });

  it('keeps the admin area dark on a first visit even for a light theme', () => {
    expect(runScript('light', { pathname: '/admin' })).toBe('dark');
    expect(runScript('light', { pathname: '/admin/leads' })).toBe('dark');
  });

  it('does not treat other paths starting with admin as the admin area', () => {
    expect(runScript('light', { pathname: '/administrators' })).toBe('light');
  });

  it('still honours a stored preference in the admin area', () => {
    expect(runScript('dark', { pathname: '/admin', stored: 'light' })).toBe('light');
  });
});
