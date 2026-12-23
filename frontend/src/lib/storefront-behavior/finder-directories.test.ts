import { describe, expect, it, vi } from 'vitest';
import type { CatalogRef } from '@/lib/api/types';
import { loadFinderDirectories } from './finder-directories';

const ref = (slug: string): CatalogRef => ({ id: slug, slug, nameUk: slug, nameEn: null });

describe('loadFinderDirectories', () => {
  it('returns both directories', async () => {
    const result = await loadFinderDirectories({
      listMakes: async () => [ref('bmw')],
      listBodyTypes: async () => [ref('sedan')],
    });
    expect(result).toEqual({ makes: [ref('bmw')], bodyTypes: [ref('sedan')] });
  });

  it('throws when a directory fails, so a cache layer never stores the failure as empty', async () => {
    await expect(
      loadFinderDirectories({
        listMakes: vi.fn().mockRejectedValue(new Error('down')),
        listBodyTypes: async () => [ref('sedan')],
      }),
    ).rejects.toThrow('down');
  });
});
