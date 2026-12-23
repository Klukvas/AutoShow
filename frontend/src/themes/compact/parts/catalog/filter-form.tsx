'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import type { CatalogRef } from '@/lib/api/types';
import { catalogLabel } from '@/lib/catalog-label';
import { cn } from '@/lib/cn';
import { signatureButton, underlinedLink } from '../ui/styles';
import { NumberField, SearchField, SelectField, type Option } from './filter-fields';
import { carSetsOf, filteredCatalogHref, singleMakeOf } from './filter-params';

export type FilterDirectories = Readonly<{
  makes: readonly CatalogRef[];
  bodyTypes: readonly CatalogRef[];
  fuelTypes: readonly CatalogRef[];
  transmissions: readonly CatalogRef[];
  driveTypes: readonly CatalogRef[];
}>;

const CONDITIONS = ['new', 'used', 'damaged'] as const;
const SORTS = ['newest', 'price_asc', 'price_desc', 'year_desc', 'year_asc', 'mileage_asc'] as const;
const DIRECTORY_FIELDS = [
  { name: 'bodyType', directory: 'bodyTypes' },
  { name: 'fuelType', directory: 'fuelTypes' },
  { name: 'transmission', directory: 'transmissions' },
  { name: 'driveType', directory: 'driveTypes' },
] as const;

function useRefOptions() {
  const locale = useLocale();
  return (items: readonly CatalogRef[]): Option[] =>
    items.map((item) => ({ value: item.slug, label: catalogLabel(item, locale) }));
}

/**
 * The catalogue filters as a GET form to /cars: it works before hydration, and with
 * JavaScript the empty answers are left out of the URL and paging restarts. Current
 * values come from the URL; the parent keys the form by it, so they refresh after
 * every navigation.
 */
export function FilterForm({
  directories,
  onApplied,
  isSheet = false,
}: {
  directories: FilterDirectories;
  onApplied?: () => void;
  isSheet?: boolean;
}) {
  const t = useTranslations('compact.catalog');
  const router = useRouter();
  const params = useSearchParams();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    router.push(filteredCatalogHref(new FormData(event.currentTarget), params));
    onApplied?.();
  };

  return (
    <form action="/cars" method="get" onSubmit={submit} className="flex flex-col gap-4">
      <SearchField label={t('search')} placeholder={t('searchPlaceholder')} value={params.get('q')} />
      <MakeField makes={directories.makes} params={params} />
      <DirectoryFields directories={directories} params={params} />
      <PriceAndSortFields params={params} />
      <FormActions isSheet={isSheet} onReset={onApplied} />
    </form>
  );
}

/** The make select, or the URL's model sets kept as they are when it cannot show them. */
function MakeField({ makes, params }: { makes: readonly CatalogRef[]; params: URLSearchParams }) {
  const t = useTranslations('catalog');
  const refOptions = useRefOptions();
  const make = singleMakeOf(params);
  const carSets = carSetsOf(params);
  if (carSets.length > 0 && !make) {
    return carSets.map((set) => <input key={set} type="hidden" name="car[]" value={set} />);
  }
  return (
    <SelectField name="car[]" label={t('filter.make')} value={make} anyLabel={t('anyOption')} options={refOptions(makes)} />
  );
}

function DirectoryFields({ directories, params }: { directories: FilterDirectories; params: URLSearchParams }) {
  const t = useTranslations('catalog');
  const refOptions = useRefOptions();
  return (
    <>
      {DIRECTORY_FIELDS.map(({ name, directory }) => (
        <SelectField
          key={name}
          name={name}
          label={t(`filter.${name}`)}
          value={params.get(name)}
          anyLabel={t('anyOption')}
          options={refOptions(directories[directory])}
        />
      ))}
      <SelectField
        name="condition"
        label={t('filter.condition')}
        value={params.get('condition')}
        anyLabel={t('anyOption')}
        options={CONDITIONS.map((value) => ({ value, label: t(`condition.${value}`) }))}
      />
    </>
  );
}

function PriceAndSortFields({ params }: { params: URLSearchParams }) {
  const t = useTranslations('catalog');
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <NumberField name="priceMin" label={t('filter.priceMin')} value={params.get('priceMin')} />
        <NumberField name="priceMax" label={t('filter.priceMax')} value={params.get('priceMax')} />
      </div>
      <SelectField
        name="sort"
        label={t('sortLabel')}
        value={params.get('sort') ?? 'newest'}
        options={SORTS.map((value) => ({ value, label: t(`sort.${value}`) }))}
      />
    </>
  );
}

function FormActions({ isSheet, onReset }: { isSheet: boolean; onReset?: () => void }) {
  const t = useTranslations('catalog');
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-x-5 gap-y-3 pt-1',
        isSheet && 'sticky bottom-0 -mx-5 border-t border-line bg-bg px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4',
      )}
    >
      <button type="submit" className={cn(signatureButton, 'min-h-12 flex-1')}>
        {t('filtersApply')}
      </button>
      <Link href="/cars" onClick={onReset} className={cn(underlinedLink, 'inline-flex min-h-11 items-center text-body-md')}>
        {t('filtersReset')}
      </Link>
    </div>
  );
}
