'use client';

import { useDemoDisclaimer } from '@/components/installation/demo-provider';
import { cn } from '@/lib/cn';
import type { CompareState, Comparison } from '@/lib/storefront/compare-state';
import { useTranslations } from 'next-intl';
import type { CompareProps } from '../contract';
import { LeadForm } from './parts/lead/lead-form';
import { CompareTable } from './parts/saved/compare-table';
import { CardPlaceholders, SavedEmpty, SavedLoadError } from './parts/saved/saved-states';
import { pageContainer, pageTitle } from './parts/ui/styles';

/**
 * The table to show, if any. A switch on purpose: a status this view does not know
 * must fail to compile instead of rendering an empty page.
 */
function comparisonToShow(state: CompareState): Comparison | null {
  switch (state.status) {
    case 'loading':
    case 'empty':
      return null;
    case 'ready':
    case 'error':
      return state.comparison;
    default:
      return state satisfies never;
  }
}

/** Compared cars side by side, then a lead form that sends the shortlist to the manager. */
export function Compare({ model }: CompareProps) {
  const { t, state, retry } = model;
  const comparison = comparisonToShow(state);
  return (
    <div className={cn(pageContainer, 'py-10 md:py-14')} aria-busy={state.status === 'loading' || undefined}>
      <h1 className={pageTitle}>{t('title')}</h1>
      <div className="mt-8 flex flex-col gap-8">
        {state.status === 'error' && (
          <SavedLoadError message={t('loadError')} retryLabel={t('retry')} isRetrying={state.isRetrying} onRetry={retry} />
        )}
        {state.status === 'loading' && <CardPlaceholders count={3} />}
        {state.status === 'empty' && <SavedEmpty message={t('empty')} catalogLabel={t('goCatalog')} />}
        {comparison && <ComparisonView comparison={comparison} model={model} />}
      </div>
    </div>
  );
}

function ComparisonView({ comparison, model }: { comparison: Comparison; model: CompareProps['model'] }) {
  const { t, removeCar, setShowingOnlyDifferences } = model;
  const tPages = useTranslations('compact.pages');
  const isDemo = useDemoDisclaimer();
  return (
    <>
      {comparison.canShowOnlyDifferences && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-body-md font-semibold text-ink">
            <input
              type="checkbox"
              checked={comparison.isShowingOnlyDifferences}
              onChange={(event) => setShowingOnlyDifferences(event.target.checked)}
              className="focus-ring h-5 w-5"
            />
            {t('onlyDiff')}
          </label>
          <p className="text-sub text-ink-2">
            <span aria-hidden className="text-ok">
              ✓
            </span>{' '}
            {t('bestLegend')}
          </p>
        </div>
      )}
      <CompareTable
        comparison={comparison}
        onRemove={removeCar}
        labels={{
          region: tPages('compareTable'),
          remove: t('remove'),
          best: t('best'),
          noDiff: t('noDiff'),
          row: (key) => t(`rows.${key}`),
        }}
      />
      <section className="mt-6 max-w-[720px]">
        {!isDemo && <p className="mb-4 text-body-md text-ink-2">{t('leadIntro')}</p>}
        <LeadForm messagePrefix={comparison.leadSummary} headingLevel="h2" />
      </section>
    </>
  );
}
