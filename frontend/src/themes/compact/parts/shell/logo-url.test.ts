import { describe, expect, it } from 'vitest';
import { safeLogoUrl } from './logo-url';

describe('safeLogoUrl', () => {
  it('keeps absolute http(s) addresses', () => {
    expect(safeLogoUrl('https://cdn.example.com/logo.svg')).toBe('https://cdn.example.com/logo.svg');
    expect(safeLogoUrl(' http://localhost:3153/logo.png ')).toBe('http://localhost:3153/logo.png');
  });

  it('drops missing, relative and non-http addresses', () => {
    expect(safeLogoUrl(null)).toBeNull();
    expect(safeLogoUrl('')).toBeNull();
    expect(safeLogoUrl('/logo.png')).toBeNull();
    expect(safeLogoUrl('javascript:alert(1)')).toBeNull();
    expect(safeLogoUrl('data:image/png;base64,AAAA')).toBeNull();
  });
});
