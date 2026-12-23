import { describe, expect, it } from 'vitest';
import { activeFilters, carSetParts, catalogHrefWithout } from './active-filters';
import { activeFilterCount } from './filter-params';

describe('activeFilters', () => {
  it('lists every narrowing value, including keys the form does not own', () => {
    const params = new URLSearchParams(
      'q=x5&car[]=bmw:x5&options[]=leather&tags[]=new&mileageMax=90000&make=audi&yearMin=2018&exclude[]=bmw:x1&cursor=2&utm_source=ad',
    );
    expect(activeFilters(params).map((filter) => filter.key)).toEqual([
      'q',
      'car[]',
      'options[]',
      'tags[]',
      'mileageMax',
      'make',
      'yearMin',
      'exclude[]',
    ]);
  });

  it('leaves out empty values and the default sort, keeps another sort', () => {
    expect(activeFilters(new URLSearchParams('bodyType=&sort=newest'))).toEqual([]);
    expect(activeFilters(new URLSearchParams('sort=price_asc'))).toEqual([{ key: 'sort', value: 'price_asc' }]);
  });

  it('does not count the sort as a filter', () => {
    expect(activeFilterCount(new URLSearchParams('sort=price_asc&q=x5&tags[]=a'))).toBe(2);
  });
});

describe('catalogHrefWithout', () => {
  it('removes one value and restarts paging', () => {
    const params = new URLSearchParams('tags[]=a&tags[]=b&q=x5&cursor=24&stack=1');
    expect(catalogHrefWithout(params, { key: 'tags[]', value: 'a' })).toBe('/cars?tags%5B%5D=b&q=x5');
  });

  it('is the bare catalogue when the last value goes', () => {
    expect(catalogHrefWithout(new URLSearchParams('q=x5'), { key: 'q', value: 'x5' })).toBe('/cars');
  });
});

describe('carSetParts', () => {
  it('reads make, models and years', () => {
    expect(carSetParts('bmw:x5,x6:2018-2022')).toEqual({ make: 'bmw', models: ['x5', 'x6'], years: '2018-2022' });
    expect(carSetParts('audi')).toEqual({ make: 'audi', models: [], years: '' });
  });
});
