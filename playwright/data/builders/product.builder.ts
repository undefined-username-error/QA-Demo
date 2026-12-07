import type { NewProduct } from '../../api/clients/products.client';
import { uniqueId } from '../../utils/helpers';

export const aProduct = (overrides: Partial<NewProduct> = {}): NewProduct => ({
  name: `Test Product ${uniqueId()}`,
  brand: 'Testify',
  category: 'gaming',
  price: 40,
  stock: 20,
  description: 'A product created by an automated test.',
  ...overrides,
});
