import type { CatalogRef } from '@/lib/api/types';
import { catalogLabel } from '@/lib/catalog-label';
import { carSetParts, type ActiveFilter, type ChipKey } from './active-filters';

export type ChipDirectories = Readonly<{
  makes: readonly CatalogRef[];
  models: readonly CatalogRef[];
  bodyTypes: readonly CatalogRef[];
  fuelTypes: readonly CatalogRef[];
  transmissions: readonly CatalogRef[];
  driveTypes: readonly CatalogRef[];
  options: readonly CatalogRef[];
  tags: readonly CatalogRef[];
}>;

type Translate = (key: string) => string;
type TranslateWith = (key: string, values?: Record<string, string>) => string;

/** The `catalog.*` message of each key's name, and the directory its values come from. */
const KEY_NAMES: Record<ChipKey, string> = {
  q: '',
  'car[]': 'filter.make',
  car: 'filter.make',
  make: 'filter.make',
  model: 'filter.model',
  yearMin: 'filter.yearMin',
  yearMax: 'filter.yearMax',
  bodyType: 'filter.bodyType',
  fuelType: 'filter.fuelType',
  transmission: 'filter.transmission',
  driveType: 'filter.driveType',
  condition: 'filter.condition',
  city: 'filter.city',
  priceMin: 'filter.priceMin',
  priceMax: 'filter.priceMax',
  mileageMax: 'filter.mileageMax',
  'options[]': 'filter.options',
  options: 'filter.options',
  'tags[]': 'filter.tags',
  tags: 'filter.tags',
  'exclude[]': '',
  exclude: '',
  sort: 'sortLabel',
};

const DIRECTORY_OF: Partial<Record<ChipKey, keyof ChipDirectories>> = {
  make: 'makes',
  model: 'models',
  bodyType: 'bodyTypes',
  fuelType: 'fuelTypes',
  transmission: 'transmissions',
  driveType: 'driveTypes',
  'options[]': 'options',
  options: 'options',
  'tags[]': 'tags',
  tags: 'tags',
};

export type ChipText = Readonly<{
  directories: ChipDirectories;
  locale: string;
  catalog: Translate;
  /** Whether `catalog.<key>` exists: URL values are free text, messages are not. */
  hasCatalog: (key: string) => boolean;
  compact: TranslateWith;
}>;

function refLabel(items: readonly CatalogRef[], slug: string, locale: string): string {
  const ref = items.find((item) => item.slug === slug);
  return ref ? catalogLabel(ref, locale) : slug;
}

/** `BMW X5, X6 · 2018-2022` for a car set. */
function carSetLabel(value: string, { directories, locale }: ChipText): string {
  const { make, models, years } = carSetParts(value);
  const modelNames = models.map((slug) => refLabel(directories.models, slug, locale)).join(', ');
  const name = [refLabel(directories.makes, make, locale), modelNames].filter(Boolean).join(' ');
  return [name, years].filter(Boolean).join(' · ');
}

/** A translated enum value (`condition`, `sort`), or the raw value when it has no message. */
function messageOrRaw(prefix: string, value: string, text: ChipText): string {
  const key = `${prefix}.${value}`;
  return text.hasCatalog(key) ? text.catalog(key) : value;
}

/** Numbers as the visitor's locale groups them; mileage with its unit ("50 000 км"). */
function numberLabel(key: ChipKey, value: string, locale: string): string | null {
  const amount = Number(value);
  if (value.trim() === '' || !Number.isFinite(amount)) return null;
  if (key === 'mileageMax') {
    return new Intl.NumberFormat(locale, { style: 'unit', unit: 'kilometer', maximumFractionDigits: 0 }).format(amount);
  }
  if (key === 'priceMin' || key === 'priceMax') return new Intl.NumberFormat(locale).format(amount);
  return null;
}

function valueLabel({ key, value }: ActiveFilter, text: ChipText): string {
  if (key === 'car[]' || key === 'car' || key === 'exclude[]' || key === 'exclude') return carSetLabel(value, text);
  if (key === 'condition') return messageOrRaw('condition', value, text);
  if (key === 'sort') return messageOrRaw('sort', value, text);
  const formatted = numberLabel(key, value, text.locale);
  if (formatted) return formatted;
  const directory = DIRECTORY_OF[key];
  return directory ? refLabel(text.directories[directory], value, text.locale) : value;
}

/** What a chip says: the filter's name and its value, e.g. `Кузов: Седан`. */
export function chipLabel(filter: ActiveFilter, text: ChipText): string {
  const value = valueLabel(filter, text);
  if (filter.key === 'q') return text.compact('chipSearch', { query: value });
  if (filter.key === 'exclude[]' || filter.key === 'exclude') return `${text.compact('chipExclude')}: ${value}`;
  return `${text.catalog(KEY_NAMES[filter.key])}: ${value}`;
}
