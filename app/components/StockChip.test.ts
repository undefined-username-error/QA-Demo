import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import { StockChip } from '#components';

describe('StockChip', () => {
  it.each([
    [0, 'Out of stock', 'text-error'],
    [1, 'Only 1 left', 'text-warning'],
    [3, 'Only 3 left', 'text-warning'],
    [4, 'In stock', 'text-success'],
  ])('shows stock %i as "%s" with %s', async (stock, text, colorClass) => {
    const wrapper = await mountSuspended(StockChip, { props: { stock } });

    const chip = wrapper.get('[data-testid="stock-status"]');
    expect(chip.text()).toBe(text);
    expect(chip.classes()).toContain(colorClass);
  });
});
