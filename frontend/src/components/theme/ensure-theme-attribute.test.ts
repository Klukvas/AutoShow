import { describe, expect, it } from 'vitest';
import { resolveInitialMode } from './ensure-theme-attribute';

describe('resolveInitialMode', () => {
  it('uses the theme default on a first visit', () => {
    expect(resolveInitialMode(null, '/', 'light')).toBe('light');
    expect(resolveInitialMode(null, '/', 'dark')).toBe('dark');
  });
  it('lets a stored preference win', () => {
    expect(resolveInitialMode('dark', '/', 'light')).toBe('dark');
    expect(resolveInitialMode('light', '/admin', 'dark')).toBe('light');
  });
  it('ignores an invalid stored value', () => {
    expect(resolveInitialMode('sepia', '/', 'light')).toBe('light');
  });
  it('keeps the admin area dark on a first visit', () => {
    expect(resolveInitialMode(null, '/admin/leads', 'light')).toBe('dark');
    expect(resolveInitialMode(null, '/administrators', 'light')).toBe('light');
  });
});
