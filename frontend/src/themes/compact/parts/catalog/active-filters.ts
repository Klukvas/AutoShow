/**
 * Every catalogue URL value that narrows (or orders) the results, so each one can be
 * shown and removed: the form's own fields and the keys only links set (options, tags,
 * exclusions, legacy make/year keys, model sets).
 */
export const CHIP_KEYS = [
  'q',
  'car[]',
  'car',
  'make',
  'model',
  'yearMin',
  'yearMax',
  'bodyType',
  'fuelType',
  'transmission',
  'driveType',
  'condition',
  'city',
  'priceMin',
  'priceMax',
  'mileageMax',
  'options[]',
  'options',
  'tags[]',
  'tags',
  'exclude[]',
  'exclude',
  'sort',
] as const;
export type ChipKey = (typeof CHIP_KEYS)[number];

export type ActiveFilter = Readonly<{ key: ChipKey; value: string }>;

const DEFAULT_SORT = 'newest';
const PAGING_KEYS = ['cursor', 'stack'];
const CATALOG_PATH = '/cars';

const isChipKey = (key: string): key is ChipKey => (CHIP_KEYS as readonly string[]).includes(key);

/** The URL's active values, in URL order; the default sort and empty values are left out. */
export function activeFilters(params: URLSearchParams): ActiveFilter[] {
  const filters: ActiveFilter[] = [];
  for (const [key, raw] of params.entries()) {
    const value = raw.trim();
    if (!isChipKey(key) || value === '') continue;
    if (key === 'sort' && value === DEFAULT_SORT) continue;
    filters.push({ key, value });
  }
  return filters;
}

/** The catalogue without one value (its first occurrence); paging restarts. */
export function catalogHrefWithout(params: URLSearchParams, removed: ActiveFilter): string {
  const next = new URLSearchParams();
  let isRemoved = false;
  for (const [key, value] of params.entries()) {
    if (PAGING_KEYS.includes(key)) continue;
    if (!isRemoved && key === removed.key && value.trim() === removed.value) {
      isRemoved = true;
      continue;
    }
    next.append(key, value);
  }
  const query = next.toString();
  return query ? `${CATALOG_PATH}?${query}` : CATALOG_PATH;
}

export type CarSetParts = Readonly<{ make: string; models: string[]; years: string }>;

/** `bmw:x5,x6:2018-2022` → make, models and year range (each part optional). */
export function carSetParts(value: string): CarSetParts {
  const [make = '', models = '', years = ''] = value.split(':');
  return { make, models: models.split(',').filter(Boolean), years };
}
