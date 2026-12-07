import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import { OrderStatusChip } from '#components';

describe('OrderStatusChip', () => {
  it.each([
    ['pending', 'bg-grey', 'mdi-clock-outline'],
    ['paid', 'bg-info', 'mdi-credit-card-check-outline'],
    ['shipped', 'bg-primary', 'mdi-truck-fast-outline'],
    ['delivered', 'bg-success', 'mdi-package-variant-closed-check'],
    ['cancelled', 'bg-error', 'mdi-close-circle-outline'],
  ] as const)('shows %s with %s and %s', async (status, color, icon) => {
    const wrapper = await mountSuspended(OrderStatusChip, { props: { status } });

    const chip = wrapper.get('[data-testid="order-status"]');
    expect(chip.text()).toBe(status);
    expect(chip.classes()).toContain(color);
    expect(chip.find(`.${icon}`).exists()).toBe(true);
  });
});
