import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime';
import { DOMWrapper, flushPromises, type VueWrapper } from '@vue/test-utils';
import { readBody, type H3Event } from 'h3';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProductFormDialog } from '#components';
import type { Product } from '#shared/types';
import { sendApiError } from '../../test-utils/nuxt/api';
import { product } from '../../test-utils/nuxt/fixtures';

const create = vi.fn<(body: unknown) => unknown>();
const update = vi.fn<(body: unknown, event: H3Event) => unknown>();
registerEndpoint('/api/products', { method: 'POST', handler: async (event) => create(await readBody(event)) });
registerEndpoint('/api/products/7', { method: 'PUT', handler: async (event) => update(await readBody(event), event) });

let wrapper: VueWrapper;

// The dialog is teleported to the body
const find = (testId: string) => new DOMWrapper(document.body).get(`[data-testid="${testId}"]`);
const field = (name: string) => find(`product-form-${name}`).get<HTMLInputElement>('input, textarea');
const save = async () => {
  await find('product-form-save').trigger('click');
  await flushPromises();
};

/** The form is filled when the dialog opens, so it is mounted closed first, like on the admin page. */
const open = async (value: Product | null) => {
  wrapper = await mountSuspended(ProductFormDialog, { props: { product: value, modelValue: false } });
  await wrapper.setProps({ modelValue: true });
  await flushPromises();
};

const lastMessage = () => useNotify().queue.value.at(-1);

describe('ProductFormDialog', () => {
  beforeEach(() => {
    clearNuxtState();
    create.mockReset().mockReturnValue(product);
    update.mockReset().mockReturnValue(product);
  });
  afterEach(() => {
    wrapper.unmount();
    document.body.innerHTML = '';
  });

  describe('for a new product', () => {
    beforeEach(() => open(null));

    it('starts empty', () => {
      expect(find('product-dialog').text()).toContain('Add product');
      expect(field('name').element.value).toBe('');
      expect(field('description').element.value).toBe('');
    });

    it('does not save while required fields are missing', async () => {
      await save();

      const text = find('product-form').text();
      expect(text).toContain('Name is required');
      expect(text).toContain('Brand is required');
      expect(text).toContain('Description is required');
      expect(text).toContain('Price must be greater than 0');
      expect(create).not.toHaveBeenCalled();
    });

    it('creates the product', async () => {
      await field('name').setValue('New Laptop');
      await field('brand').setValue('Acme');
      await field('price').setValue('99.5');
      await field('price').trigger('blur');
      await field('description').setValue('Long enough text.');
      await save();
      await vi.waitFor(() => expect(wrapper.emitted('saved')).toHaveLength(1));

      expect(create).toHaveBeenCalledExactlyOnceWith({
        name: 'New Laptop',
        brand: 'Acme',
        category: 'laptops',
        price: 99.5,
        discount: 0,
        stock: 0,
        description: 'Long enough text.',
        tags: [],
        color: '#3F51B5',
        featured: false,
      });
      expect(wrapper.emitted('saved')).toEqual([[product]]);
      expect(wrapper.emitted('update:modelValue')).toEqual([[false]]);
      expect(lastMessage()).toMatchObject({ text: 'Product created', color: 'success' });
    });
  });

  describe('for an existing product', () => {
    beforeEach(() => open(product));

    it('starts with its values', () => {
      expect(find('product-dialog').text()).toContain('Edit Test Laptop');
      expect(field('name').element.value).toBe('Test Laptop');
      expect(field('brand').element.value).toBe('Acme');
      expect(field('description').element.value).toBe(product.description);
    });

    it('saves the changes', async () => {
      await field('name').setValue('Renamed');
      await save();
      await vi.waitFor(() => expect(wrapper.emitted('saved')).toHaveLength(1));

      expect(update).toHaveBeenCalledOnce();
      expect(update.mock.calls[0]![0]).toMatchObject({ name: 'Renamed', brand: 'Acme', price: 200, tags: ['test'] });
      expect(create).not.toHaveBeenCalled();
      expect(lastMessage()).toMatchObject({ text: 'Product updated' });
    });

    it('does not change the product itself while editing', async () => {
      await field('name').setValue('Renamed');

      expect(product.name).toBe('Test Laptop');
    });

    it('shows validation errors from the API and stays open', async () => {
      update.mockImplementation((_body, event) =>
        sendApiError(event, 422, 'Validation failed.', [{ field: 'name', message: 'Name is taken' }]),
      );
      await save();
      await vi.waitFor(() => expect(lastMessage()).toMatchObject({ color: 'error' }));
      await flushPromises();

      expect(find('product-form-name').text()).toContain('Name is taken');
      expect(wrapper.emitted('saved')).toBeUndefined();
      expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    });

    it('closes without saving on cancel', async () => {
      await field('name').setValue('Renamed');
      await find('product-form-cancel').trigger('click');

      expect(wrapper.emitted('update:modelValue')).toEqual([[false]]);
      expect(update).not.toHaveBeenCalled();
    });

    it('starts again with the saved values when it is reopened', async () => {
      await field('name').setValue('Renamed');
      await wrapper.setProps({ modelValue: false });
      await wrapper.setProps({ modelValue: true });
      await flushPromises();

      expect(field('name').element.value).toBe('Test Laptop');
    });
  });
});
