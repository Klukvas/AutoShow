import { describe, expect, it } from 'vitest';
import { installationSchema } from './config';

describe('installation API boundary', () => {
  const installation = {
    installationId: 'dealer-a',
    fontPreset: 'default',
    features: { reviews: true, demoDisclaimer: true },
  };
  it('defaults to demo off for older backends', () => {
    const legacy = { ...installation, features: { reviews: true } };
    expect(installationSchema.parse(legacy).features.demoDisclaimer).toBe(false);
  });
  it('preserves an explicit false demo flag', () => {
    const features = { reviews: true, demoDisclaimer: false };
    expect(installationSchema.parse({ ...installation, features }).features).toEqual(features);
  });
  it.each(['true', 'false', 1, null])('rejects non-boolean demo flag %j', (demoDisclaimer) => {
    const features = { reviews: true, demoDisclaimer };
    expect(() => installationSchema.parse({ ...installation, features })).toThrow();
  });
  it('accepts the default and the minimal font preset without duplicating car contracts', () => {
    expect(installationSchema.parse(installation)).toEqual(installation);
    expect(
      installationSchema.parse({
        ...installation,
        fontPreset: 'system',
        features: { reviews: false },
      }).features.reviews,
    ).toBe(false);
  });
  it('ignores the themeId a backend still sends: the theme is fixed when the image is built', () => {
    expect(installationSchema.parse({ ...installation, themeId: 'compact' })).toEqual(installation);
  });
  it('rejects a malformed flag instead of truthy string coercion', () => {
    expect(() =>
      installationSchema.parse({ ...installation, features: { reviews: 'false' } }),
    ).toThrow();
    expect(() => installationSchema.parse({ ...installation, fontPreset: '<style>' })).toThrow();
  });
});
