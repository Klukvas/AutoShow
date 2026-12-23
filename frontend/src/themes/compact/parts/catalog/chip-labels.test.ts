import { describe, expect, it } from 'vitest';
import { chipLabel, type ChipText } from './chip-labels';

const messages: Record<string, string> = {
  'filter.condition': 'Стан',
  'condition.used': 'Вживане',
  sortLabel: 'Сортування',
  'sort.price_asc': 'Спершу дешевші',
  'filter.mileageMax': 'Пробіг до',
  'filter.priceMax': 'Ціна до',
};

const text: ChipText = {
  directories: { makes: [], models: [], bodyTypes: [], fuelTypes: [], transmissions: [], driveTypes: [], options: [], tags: [] },
  locale: 'uk',
  catalog: (key) => {
    if (!(key in messages)) throw new Error(`MISSING_MESSAGE: catalog.${key}`);
    return messages[key];
  },
  hasCatalog: (key) => key in messages,
  compact: (key) => key,
};

const normalSpaces = (label: string) => label.replace(/\s/g, ' ');

describe('chipLabel', () => {
  it('translates known condition and sort values', () => {
    expect(chipLabel({ key: 'condition', value: 'used' }, text)).toBe('Стан: Вживане');
    expect(chipLabel({ key: 'sort', value: 'price_asc' }, text)).toBe('Сортування: Спершу дешевші');
  });

  it('shows unknown condition and sort values as typed instead of a missing message', () => {
    expect(chipLabel({ key: 'condition', value: 'foo' }, text)).toBe('Стан: foo');
    expect(chipLabel({ key: 'sort', value: 'weird' }, text)).toBe('Сортування: weird');
  });

  it('groups numbers for the locale and gives mileage its unit', () => {
    expect(normalSpaces(chipLabel({ key: 'mileageMax', value: '50000' }, text))).toBe('Пробіг до: 50 000 км');
    expect(normalSpaces(chipLabel({ key: 'priceMax', value: '25000' }, text))).toBe('Ціна до: 25 000');
    expect(chipLabel({ key: 'mileageMax', value: 'abc' }, text)).toBe('Пробіг до: abc');
  });
});
