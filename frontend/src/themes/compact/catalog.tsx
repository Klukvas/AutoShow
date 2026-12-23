import { useTranslations } from 'next-intl';
import { Suspense } from 'react';
import { CatalogNewBatchScroller } from '@/components/listing/catalog-new-batch-scroller';
import { cn } from '@/lib/cn';
import type { CatalogProps } from '../contract';
import { ActiveFilterChips } from './parts/catalog/active-filter-chips';
import { CatalogResultsView } from './parts/catalog/catalog-results';
import { FilterRail, FilterSheetOpener } from './parts/catalog/filter-panel';
import type { FilterDirectories } from './parts/catalog/filter-form';
import { pageContainer, pageTitle } from './parts/ui/styles';

/**
 * The catalogue: a serif title with the live count, filters as a left rail on desktop
 * and a sheet on smaller screens, then the result grid with cursor paging.
 */
export function Catalog({ model }: CatalogProps) {
  const tc = useTranslations('compact.catalog');
  const { filters } = model;
  const directories: FilterDirectories = {
    makes: filters.makes,
    bodyTypes: filters.bodyTypes,
    fuelTypes: filters.fuelTypes,
    transmissions: filters.transmissions,
    driveTypes: filters.driveTypes,
  };

  return (
    <div className={cn(pageContainer, 'pb-20 pt-10 md:pt-14')}>
      <header className="compact-frame mb-8 flex flex-col gap-3 border-b border-line pb-8 md:mb-10">
        <p className="text-sub font-semibold uppercase tracking-[0.12em] text-lot-gold">{tc('eyebrow')}</p>
        <h1 className={pageTitle}>{model.t('title')}</h1>
        <p aria-live="polite" aria-atomic="true" className="tabular min-h-6 text-body-md text-ink-2">
          {model.resultCount !== undefined && model.t('resultCount', { count: model.resultCount })}
        </p>
      </header>
      <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12">
        <FilterRail directories={directories} />
        <section aria-label={tc('resultsLabel')} className="min-w-0">
          <div className="mb-6 lg:mb-0">
            <FilterSheetOpener directories={directories} />
          </div>
          <Suspense fallback={null}>
            <ActiveFilterChips directories={filters} />
          </Suspense>
          <CatalogResultsView results={model.results} baseCurrency={model.baseCurrency} />
        </section>
      </div>
      <CatalogNewBatchScroller />
    </div>
  );
}
