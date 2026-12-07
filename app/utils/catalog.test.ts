import { describe, expect, it } from 'vitest';
import {
  countActiveFilters,
  emptyFilters,
  filtersToQuery,
  MAX_PRICE,
  mergeQuery,
  queryValue,
  readFilters,
} from './catalog';

const filters = {
  brands: ['AMD', 'Lumex'],
  price: [100, 500] as [number, number],
  minRating: 4,
  inStock: true,
  onSale: true,
};

const query = {
  brand: 'AMD,Lumex',
  minPrice: '100',
  maxPrice: '500',
  minRating: '4',
  inStock: 'true',
  onSale: 'true',
};

describe('queryValue', () => {
  it.each([
    ['text', 'text'],
    ['', ''],
    [undefined, undefined],
    [null, undefined],
    [['a', 'b'], undefined],
  ])('reads %j as %j', (value, expected) => {
    expect(queryValue({ key: value }, 'key')).toBe(expected);
  });
});

describe('readFilters', () => {
  it('reads every filter from the URL', () => {
    expect(readFilters(query)).toEqual(filters);
  });

  it('uses no filters for an empty URL', () => {
    expect(readFilters({})).toEqual(emptyFilters());
  });

  it('ignores empty brands and other values than "true"', () => {
    expect(readFilters({ brand: ',AMD,', inStock: 'false', onSale: '1' })).toMatchObject({
      brands: ['AMD'],
      inStock: false,
      onSale: false,
    });
  });
});

describe('filtersToQuery', () => {
  it('is the opposite of readFilters', () => {
    expect(filtersToQuery(filters)).toEqual(query);
  });

  it('leaves out filters that are not used', () => {
    expect(Object.values(filtersToQuery(emptyFilters())).every((v) => v === undefined)).toBe(true);
  });
});

describe('mergeQuery', () => {
  it('adds, replaces and removes values', () => {
    expect(mergeQuery({ search: 'pc', sort: 'name', brand: 'AMD' }, { sort: 'rating', brand: undefined })).toEqual({
      search: 'pc',
      sort: 'rating',
    });
  });

  it('drops empty values', () => {
    expect(mergeQuery({ search: '' }, { brand: '' })).toEqual({});
  });

  it('goes back to the first page by default', () => {
    expect(mergeQuery({ page: '3' }, { sort: 'name' })).toEqual({ sort: 'name' });
  });

  it('can keep the page', () => {
    expect(mergeQuery({ page: '3', sort: 'name' }, { page: '4' }, false)).toEqual({ page: '4', sort: 'name' });
  });

  it('does not change the current query', () => {
    const current = { page: '3' };
    mergeQuery(current, { sort: 'name' });

    expect(current).toEqual({ page: '3' });
  });
});

describe('countActiveFilters', () => {
  it.each([
    ['nothing', {}, 0],
    ['each brand', { brands: ['AMD', 'Lumex'] }, 2],
    ['a minimum price', { price: [100, MAX_PRICE] }, 1],
    ['a maximum price', { price: [0, 500] }, 1],
    ['a price range once', { price: [100, 500] }, 1],
    ['the rating', { minRating: 4 }, 1],
    ['stock', { inStock: true }, 1],
    ['sale', { onSale: true }, 1],
    ['everything', filters, 6],
  ])('counts %s', (_name, changes, count) => {
    expect(countActiveFilters({ ...emptyFilters(), ...(changes as object) })).toBe(count);
  });
});
