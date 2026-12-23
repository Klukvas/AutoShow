import { activeFilters } from './active-filters';

/** Catalogue URL keys the filter form owns; everything else in the URL is kept as is. */
export const FORM_KEYS = [
  'q',
  'car[]',
  'car',
  'bodyType',
  'fuelType',
  'transmission',
  'driveType',
  'condition',
  'priceMin',
  'priceMax',
  'sort',
  // Pagination restarts with every new filter.
  'cursor',
  'stack',
] as const;
// Legacy keys (?make=&model=&yearMin=) are not owned: they keep working until a make is
// chosen, and then car[] takes precedence over them (see lib/car-filter).

const CATALOG_PATH = '/cars';

/** The car sets of the URL, in either spelling. */
export function carSetsOf(params: URLSearchParams): string[] {
  return [...params.getAll('car[]'), ...params.getAll('car')].filter(Boolean);
}

/** The make the form can show: the selection is exactly one bare make. */
export function singleMakeOf(params: URLSearchParams): string {
  const sets = carSetsOf(params);
  return sets.length === 1 && !sets[0].includes(':') ? sets[0] : '';
}

/**
 * The catalogue URL of a submitted filter form: its non-empty answers, plus the URL's
 * own keys the form does not own (search text, options, tags, exclusions).
 */
export function filteredCatalogHref(form: FormData, current: URLSearchParams): string {
  const next = new URLSearchParams();
  for (const [key, value] of current.entries()) {
    if (!(FORM_KEYS as readonly string[]).includes(key)) next.append(key, value);
  }
  for (const [key, value] of form.entries()) {
    if (typeof value === 'string' && value.trim() !== '') next.append(key, value.trim());
  }
  const query = next.toString();
  return query ? `${CATALOG_PATH}?${query}` : CATALOG_PATH;
}

/** How many filters the URL applies (sort and paging are not filters). */
export function activeFilterCount(params: URLSearchParams): number {
  return activeFilters(params).filter((filter) => filter.key !== 'sort').length;
}
