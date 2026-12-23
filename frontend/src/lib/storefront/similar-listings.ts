import type { PublicListing } from '@/lib/api/types';

/** Cards shown under a car page. */
export const SIMILAR_LIMIT = 3;
/** One more than shown, so excluding the current listing still leaves a full row. */
export const SIMILAR_FETCH_LIMIT = SIMILAR_LIMIT + 1;

/** Same-make siblings of a listing, never the listing itself. */
export function pickSimilar(items: readonly PublicListing[], listingId: string): PublicListing[] {
  return items.filter((item) => item.id !== listingId).slice(0, SIMILAR_LIMIT);
}

export type SimilarListingsApi = {
  listListings: (
    query: { make: string; limit: number },
    opts: { revalidate: number },
  ) => Promise<{ items: PublicListing[] }>;
};

/** A failed request leaves the car page without the section, never without the page. */
export async function loadSimilarListings(
  api: SimilarListingsApi,
  listing: PublicListing,
): Promise<PublicListing[]> {
  const page = await api
    .listListings({ make: listing.make.slug, limit: SIMILAR_FETCH_LIMIT }, { revalidate: 60 })
    .catch(() => ({ items: [] as PublicListing[] }));
  return pickSimilar(page.items, listing.id);
}
