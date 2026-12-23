import { unstable_cache } from 'next/cache';
import { publicApi } from '@/lib/api/public';
import type { CatalogMake, CatalogRef } from '@/lib/api/types';

/**
 * Choices for a vehicle finder (make, body type). Optional by design: a directory that
 * fails comes back empty, and a theme hides the control instead of failing the page.
 */
export type FinderDirectories = Readonly<{
  makes: readonly CatalogMake[];
  bodyTypes: readonly CatalogRef[];
}>;

export const EMPTY_FINDER_DIRECTORIES: FinderDirectories = { makes: [], bodyTypes: [] };

export type FinderDirectoriesApi = {
  listMakes: () => Promise<CatalogMake[]>;
  listBodyTypes: () => Promise<CatalogRef[]>;
};

/** Throws when either directory fails, so a cache layer never stores a failure as "empty". */
export async function loadFinderDirectories(api: FinderDirectoriesApi): Promise<FinderDirectories> {
  const [makes, bodyTypes] = await Promise.all([api.listMakes(), api.listBodyTypes()]);
  return { makes, bodyTypes };
}

// Short, because nothing revalidates this cache by tag: a make added in admin should show up soon.
const REVALIDATE_SECONDS = 60;

const getCachedFinderDirectories = unstable_cache(
  () =>
    loadFinderDirectories({
      listMakes: () => publicApi.listMakes(),
      listBodyTypes: () => publicApi.listSimpleCatalog<CatalogRef>('body-types'),
    }),
  ['storefront-finder-directories'],
  { revalidate: REVALIDATE_SECONDS },
);

/**
 * Not part of `HomeModel`: only a theme with a finder calls it, so a theme without one
 * makes no extra request. It lives here, not in `lib/storefront/`, because themes may not
 * import that folder's data access (theme-folders.test.ts) but may call this. A failure is
 * caught outside the cache, so it is never stored: the next request tries again.
 */
export async function getFinderDirectories(): Promise<FinderDirectories> {
  try {
    return await getCachedFinderDirectories();
  } catch {
    return EMPTY_FINDER_DIRECTORIES;
  }
}
