import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import { ProductImage } from '#components';

describe('ProductImage', () => {
  it('shows the category icon on the product colour', async () => {
    const wrapper = await mountSuspended(ProductImage, { props: { category: 'audio', color: '#112233' } });

    const image = wrapper.get('[data-testid="product-image"]');
    expect(image.find('.mdi-headphones').exists()).toBe(true);
    expect(image.attributes('style')).toContain('#112233');
    expect(image.attributes('style')).toContain('height: 180px');
  });

  it('accepts a height and an icon size', async () => {
    const wrapper = await mountSuspended(ProductImage, {
      props: { category: 'audio', color: '#112233', height: 90, iconSize: 30 },
    });

    expect(wrapper.get('[data-testid="product-image"]').attributes('style')).toContain('height: 90px');
    expect(wrapper.get('.mdi-headphones').attributes('style')).toContain('font-size: 30px');
  });

  it('renders its slot', async () => {
    const wrapper = await mountSuspended(ProductImage, {
      props: { category: 'audio', color: '#112233' },
      slots: { default: () => 'Badge' },
    });

    expect(wrapper.text()).toContain('Badge');
  });
});
