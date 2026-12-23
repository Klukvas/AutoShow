import { describe, expect, it } from 'vitest';
import { activeFilterCount, filteredCatalogHref, singleMakeOf } from './filter-params';

const formOf = (entries: Array<[string, string]>) => {
  const form = new FormData();
  for (const [key, value] of entries) form.append(key, value);
  return form;
};

describe('filteredCatalogHref', () => {
  it('keeps only answered fields and the keys the form does not own', () => {
    const current = new URLSearchParams('q=x5&options[]=leather&cursor=24&stack=&car[]=audi&sort=price_asc');
    const href = filteredCatalogHref(
      formOf([['q', 'x5 m'], ['car[]', 'bmw'], ['bodyType', ''], ['priceMax', ' 30000 '], ['sort', 'newest']]),
      current,
    );
    expect(href).toBe('/cars?options%5B%5D=leather&q=x5+m&car%5B%5D=bmw&priceMax=30000&sort=newest');
  });

  it('is the bare catalogue when nothing is chosen', () => {
    expect(filteredCatalogHref(formOf([['bodyType', '']]), new URLSearchParams('cursor=2'))).toBe('/cars');
  });

  it('drops the search text when the field is cleared', () => {
    expect(filteredCatalogHref(formOf([['q', ' ']]), new URLSearchParams('q=x5'))).toBe('/cars');
  });
});

describe('singleMakeOf', () => {
  it('shows a make only when it is the whole selection', () => {
    expect(singleMakeOf(new URLSearchParams('car[]=bmw'))).toBe('bmw');
    expect(singleMakeOf(new URLSearchParams('car[]=bmw:x5'))).toBe('');
    expect(singleMakeOf(new URLSearchParams('car[]=bmw&car[]=audi'))).toBe('');
  });
});

describe('activeFilterCount', () => {
  it('counts car sets and filters, not sort or paging', () => {
    expect(activeFilterCount(new URLSearchParams('car[]=bmw&bodyType=sedan&sort=newest&cursor=1'))).toBe(2);
  });
});
