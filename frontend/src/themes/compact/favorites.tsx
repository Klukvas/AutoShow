'use client';

import type { FavoritesProps } from '../contract';
import { InventoryCard } from './inventory-card';
import { CardPlaceholders, SavedEmpty, SavedLoadError, placeholderCount } from './parts/saved/saved-states';
import { pageContainer, pageTitle } from './parts/ui/styles';
import { cn } from '@/lib/cn';
import type { PublicListing } from '@/lib/api/types';

/**
 * Saved cars: loading placeholders, a retry notice when some did not load (with the
 * ones that did), the empty state, or the gallery. A car leaves through its card's
 * save toggle; the shared provider persists the change.
 */
export function Favorites({ model }: FavoritesProps) {
  const { t, state, retry } = model;
  const isLoading = state.status === 'loading';
  return (
    <div className={cn(pageContainer, 'py-10 md:py-14')} aria-busy={isLoading || undefined}>
      <h1 className={pageTitle}>{t('title')}</h1>
      <div className="mt-8 flex flex-col gap-8">
        {state.status === 'error' && (
          <SavedLoadError
            message={t('loadError')}
            retryLabel={t('retry')}
            isRetrying={state.isRetrying}
            onRetry={retry}
          />
        )}
        {state.status === 'loading' && <CardPlaceholders count={placeholderCount(state.savedCount)} />}
        {state.status === 'empty' && <SavedEmpty message={t('empty')} catalogLabel={t('goCatalog')} />}
        {(state.status === 'ready' || state.status === 'error') && <SavedGrid listings={state.listings} />}
      </div>
    </div>
  );
}

function SavedGrid({ listings }: { listings: readonly PublicListing[] }) {
  if (listings.length === 0) return null;
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing) => (
        <InventoryCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}
