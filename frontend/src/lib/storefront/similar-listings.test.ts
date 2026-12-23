import { describe, expect, it, vi } from 'vitest';
import type { PublicListing } from '@/lib/api/types';
import { SIMILAR_FETCH_LIMIT, loadSimilarListings, pickSimilar } from './similar-listings';

const car = (id: string, make = 'bmw') => ({ id, make: { slug: make } }) as unknown as PublicListing;

describe('pickSimilar', () => {
  it('drops the listing itself and keeps three', () => {
    const items = [car('a'), car('b'), car('c'), car('d'), car('e')];
    expect(pickSimilar(items, 'a').map((item) => item.id)).toEqual(['b', 'c', 'd']);
    expect(pickSimilar([car('a')], 'a')).toEqual([]);
  });
});

describe('loadSimilarListings', () => {
  it('asks for the same make, one more than it shows, and caches for a minute', async () => {
    const listListings = vi.fn().mockResolvedValue({ items: [car('a'), car('b')] });
    const result = await loadSimilarListings({ listListings }, car('a', 'audi'));
    expect(listListings).toHaveBeenCalledWith(
      { make: 'audi', limit: SIMILAR_FETCH_LIMIT },
      { revalidate: 60 },
    );
    expect(result.map((item) => item.id)).toEqual(['b']);
  });

  it('comes back empty when the request fails, so the car page still renders', async () => {
    const listListings = vi.fn().mockRejectedValue(new Error('down'));
    await expect(loadSimilarListings({ listListings }, car('a'))).resolves.toEqual([]);
  });
});
