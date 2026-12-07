import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import { CatalogFilters } from '#components';

const mountFilters = (changes: object = {}) =>
  mountSuspended(CatalogFilters, {
    props: {
      brands: ['AMD', 'Lumex'],
      modelValue: reactive({
        brands: [] as string[],
        price: [0, 3500] as [number, number],
        minRating: 0,
        inStock: false,
        onSale: false,
        ...changes,
      }),
    },
  });

describe('CatalogFilters', () => {
  it('lists the brands', async () => {
    const wrapper = await mountFilters();

    expect(wrapper.get('[data-testid="filter-brand-amd"]').text()).toBe('AMD');
    expect(wrapper.get('[data-testid="filter-brand-lumex"]').text()).toBe('Lumex');
  });

  it.each([
    [[0, 3500], '$0.00$3,500.00+'],
    [[100, 500], '$100.00$500.00'],
  ])('shows the price range %j as %s', async (price, text) => {
    const wrapper = await mountFilters({ price });

    expect(wrapper.get('[data-testid="filter-price-label"]').text()).toBe(text);
  });

  it.each([
    [0, 'Any'],
    [4, '4+ stars'],
  ])('shows the minimum rating %d as %s', async (minRating, text) => {
    expect((await mountFilters({ minRating })).text()).toContain(text);
  });

  it('adds and removes brands', async () => {
    const wrapper = await mountFilters({ brands: ['AMD'] });
    const model = wrapper.props('modelValue');
    await wrapper.get('[data-testid="filter-brand-lumex"] input').setValue(true);
    expect(model.brands).toEqual(['AMD', 'Lumex']);

    await wrapper.get('[data-testid="filter-brand-amd"] input').setValue(false);
    expect(model.brands).toEqual(['Lumex']);
  });

  it.each([
    ['filter-in-stock', 'inStock'],
    ['filter-on-sale', 'onSale'],
  ] as const)('%s switches %s', async (testId, key) => {
    const wrapper = await mountFilters();
    await wrapper.get(`[data-testid="${testId}"] input`).setValue(true);

    expect(wrapper.props('modelValue')[key]).toBe(true);
  });

  it('sets the minimum rating', async () => {
    const wrapper = await mountFilters();
    await wrapper.get('[data-testid="filter-rating"]').findAll('button')[3]!.trigger('click');

    expect(wrapper.props('modelValue').minRating).toBe(4);
  });

  it('asks the page to reset', async () => {
    const wrapper = await mountFilters();
    await wrapper.get('[data-testid="filters-reset"]').trigger('click');

    expect(wrapper.emitted('reset')).toHaveLength(1);
  });
});
