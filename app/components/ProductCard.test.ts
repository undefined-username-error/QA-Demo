import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime';
import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import { readBody, type H3Event } from 'h3';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProductCard } from '#components';
import type { Product } from '#shared/types';
import { sendApiError } from '../../test-utils/nuxt/api';
import { cart, product } from '../../test-utils/nuxt/fixtures';

const add = vi.fn<(body: unknown, event: H3Event) => unknown>();
registerEndpoint('/api/cart/items', { method: 'POST', handler: async (event) => add(await readBody(event), event) });

const mountCard = (changes: Partial<Product> = {}, view?: 'grid' | 'list') =>
  mountSuspended(ProductCard, { props: { product: { ...product, ...changes }, view } });

enableAutoUnmount(afterEach);

describe('ProductCard', () => {
  beforeEach(() => {
    clearNuxtState();
    add.mockReset().mockReturnValue(cart);
  });

  it('shows the product', async () => {
    const wrapper = await mountCard({ discount: 10 });

    expect(wrapper.find('[data-testid="product-card-7"]').exists()).toBe(true);
    expect(wrapper.get('[data-testid="product-name"]').text()).toBe('Test Laptop');
    expect(wrapper.get('[data-testid="product-brand"]').text()).toBe('Acme');
    expect(wrapper.get('[data-testid="price-current"]').text()).toBe('$180.00');
    expect(wrapper.get('[data-testid="stock-status"]').text()).toBe('In stock');
    expect(wrapper.text()).toContain('4.5 (12)');
  });

  it('links to the product page', async () => {
    const links = (await mountCard()).findAll('a');

    expect(links.map((a) => a.attributes('href'))).toEqual(['/products/7', '/products/7']);
  });

  it.each([true, false])('shows the featured badge only for featured products (%s)', async (featured) => {
    const wrapper = await mountCard({ featured });

    expect(wrapper.find('[data-testid="featured-badge"]').exists()).toBe(featured);
  });

  it('has a wishlist button', async () => {
    expect((await mountCard()).find('[data-testid="wishlist-toggle"]').exists()).toBe(true);
  });

  it('shows the description only in the list view', async () => {
    expect((await mountCard({}, 'list')).text()).toContain(product.description);
    expect((await mountCard({}, 'grid')).text()).not.toContain(product.description);
    expect((await mountCard()).text()).not.toContain(product.description);
  });

  it('adds the product to the cart and confirms it', async () => {
    const wrapper = await mountCard();
    await wrapper.get('[data-testid="add-to-cart"]').trigger('click');
    await flushPromises();
    await vi.waitFor(() => expect(useNotify().queue.value).toHaveLength(1));

    expect(add).toHaveBeenCalledExactlyOnceWith({ productId: 7, quantity: 1 }, expect.anything());
    expect(useCart().cart.value).toEqual(cart);
    expect(useNotify().queue.value[0]).toMatchObject({ text: 'Test Laptop added to cart', color: 'success' });
  });

  it('shows the error from the API', async () => {
    add.mockImplementation((_body, event) => sendApiError(event, 409, 'Only 3 left.'));
    const wrapper = await mountCard();
    await wrapper.get('[data-testid="add-to-cart"]').trigger('click');
    await vi.waitFor(() => expect(useNotify().queue.value).toHaveLength(1));

    expect(useNotify().queue.value[0]).toMatchObject({ color: 'error', text: 'Only 3 left.' });
  });

  it('cannot add a product that is out of stock', async () => {
    const wrapper = await mountCard({ stock: 0 });
    const button = wrapper.get('[data-testid="add-to-cart"]');
    await button.trigger('click');
    await flushPromises();

    expect(button.attributes('disabled')).toBeDefined();
    expect(add).not.toHaveBeenCalled();
  });
});
