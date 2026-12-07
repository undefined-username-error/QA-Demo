import type { Cart, Product, PublicUser } from '#shared/types';

export const customer: PublicUser = {
  id: 2,
  email: 'customer@techstore.dev',
  firstName: 'Casey',
  lastName: 'Customer',
  role: 'customer',
  locked: false,
  phone: '',
  birthDate: null,
  newsletter: false,
  address: null,
  createdAt: '2026-01-15T09:00:00.000Z',
};

export const admin: PublicUser = { ...customer, id: 1, email: 'admin@techstore.dev', role: 'admin' };

export const product: Product = {
  id: 7,
  sku: 'TS-LAP-0007',
  name: 'Test Laptop',
  brand: 'Acme',
  category: 'laptops',
  price: 200,
  discount: 0,
  stock: 10,
  rating: 4.5,
  reviewCount: 12,
  reviews: [],
  description: 'A laptop used in tests.',
  specs: {},
  tags: ['test'],
  color: '#112233',
  featured: false,
  createdAt: '2026-01-15T09:00:00.000Z',
};

export const cart: Cart = {
  items: [
    {
      productId: 7,
      name: 'Test Laptop',
      price: 200,
      quantity: 2,
      lineTotal: 400,
      stock: 10,
      category: 'laptops',
      color: '#112233',
    },
  ],
  itemCount: 2,
  subtotal: 400,
};
