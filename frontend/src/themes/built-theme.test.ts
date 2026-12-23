import { describe, expect, it } from 'vitest';
import {
  builtThemeDefaultMode,
  builtThemeId,
  resolveDefaultMode,
  verifiedThemeId,
} from './built-theme';

describe('built theme id', () => {
  it('is the reference theme under vitest, whatever STOREFRONT_THEME the shell exports', () => {
    expect(builtThemeId).toBe('current');
  });

  it('returns the id when the bundled folder is the requested one', () => {
    expect(verifiedThemeId('compact', 'compact')).toBe('compact');
  });

  it('fails when the bundle contains another theme than the requested one', () => {
    expect(() => verifiedThemeId('compact', 'current')).toThrow(
      'Storefront theme mismatch: STOREFRONT_THEME="compact" was requested, ' +
        'but the bundled theme folder identifies itself as "current"',
    );
  });

  it.each([undefined, ''])('fails when the id was not inlined (%j)', (requested) => {
    expect(() => verifiedThemeId(requested, 'current')).toThrow('STOREFRONT_THEME was not inlined');
  });
});

describe('default colour mode', () => {
  it('is dark under vitest, where the bundled theme exports none', () => {
    expect(builtThemeDefaultMode).toBe('dark');
  });

  it.each(['light', 'dark'] as const)('keeps a valid export (%s)', (mode) => {
    expect(resolveDefaultMode(mode)).toBe(mode);
  });

  it.each([undefined, null, '', 'sepia', 'LIGHT', 1, {}])(
    'falls back to dark when the export is missing or invalid (%j)',
    (value) => {
      expect(resolveDefaultMode(value)).toBe('dark');
    },
  );
});
