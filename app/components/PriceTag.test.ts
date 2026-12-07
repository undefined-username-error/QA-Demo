import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import { PriceTag } from '#components';

describe('PriceTag', () => {
  it('shows only the price without a discount', async () => {
    const wrapper = await mountSuspended(PriceTag, { props: { price: 1299, discount: 0 } });

    expect(wrapper.get('[data-testid="price-current"]').text()).toBe('$1,299.00');
    expect(wrapper.find('[data-testid="price-original"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="price-discount"]').exists()).toBe(false);
  });

  it('shows the new price, the old price and the percentage with a discount', async () => {
    const wrapper = await mountSuspended(PriceTag, { props: { price: 200, discount: 15 } });

    expect(wrapper.get('[data-testid="price-current"]').text()).toBe('$170.00');
    expect(wrapper.get('[data-testid="price-original"]').text()).toBe('$200.00');
    expect(wrapper.get('[data-testid="price-discount"]').text()).toBe('-15%');
  });

  it.each([
    [undefined, 'text-title-large'],
    ['small', 'text-title-large'],
    ['large', 'text-headline-medium'],
  ] as const)('size %s uses %s', async (size, cssClass) => {
    const wrapper = await mountSuspended(PriceTag, { props: { price: 10, discount: 0, size } });

    expect(wrapper.get('[data-testid="price-current"]').classes()).toContain(cssClass);
  });
});
