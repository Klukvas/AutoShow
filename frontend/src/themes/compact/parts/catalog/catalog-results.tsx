import { useTranslations } from 'next-intl';
import type { CatalogModel } from '@/lib/storefront/catalog-model';
import { InventoryCard } from '../../inventory-card';
import { CatalogEmpty, CatalogError } from './catalog-states';
import { LoadMore } from './load-more';

type Results = CatalogModel['results'];
type Continuation = Extract<Results, { status: 'found' }>['continuation'];

const PRIORITY_CARDS = 3;
const GRID_SIZES = '(min-width: 1280px) 340px, (min-width: 640px) 50vw, 100vw';

/** The result list in its three states, followed by the way to see more. */
export function CatalogResultsView({ results, baseCurrency }: { results: Results; baseCurrency: CatalogModel['baseCurrency'] }) {
  if (results.status === 'error') return <CatalogError retryHref={results.retryHref} />;
  if (results.status === 'empty') {
    return (
      <>
        <CatalogEmpty />
        <ContinuationView continuation={results.continuation} />
      </>
    );
  }
  return (
    <>
      <ul className="grid list-none gap-x-6 gap-y-10 p-0 sm:grid-cols-2 xl:grid-cols-3">
        {results.items.map((listing, idx) => (
          <li key={listing.id} className="min-w-0">
            {/* Focus target of CatalogNewBatchScroller after "load more". */}
            <div
              tabIndex={-1}
              data-catalog-new={idx === results.newStartIndex ? 'true' : undefined}
              className="min-w-0 focus:outline-none"
            >
              <InventoryCard
                listing={listing}
                priority={idx < PRIORITY_CARDS}
                sizes={GRID_SIZES}
                baseCurrency={baseCurrency}
              />
            </div>
          </li>
        ))}
      </ul>
      <ContinuationView continuation={results.continuation} />
    </>
  );
}

function ContinuationView({ continuation }: { continuation: Continuation }) {
  const t = useTranslations('catalog');
  if (!continuation) return null;
  return (
    <div className="mt-12 flex justify-center border-t border-line pt-10">
      {continuation.kind === 'load-more' ? (
        <LoadMore nextCursor={continuation.nextCursor} />
      ) : (
        <p role="status" className="max-w-[56ch] text-center text-body-md text-ink-2">
          {t('limitNotice', { count: continuation.shownCount })}
        </p>
      )}
    </div>
  );
}
