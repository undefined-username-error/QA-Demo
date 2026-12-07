import type { Order } from '../../shared/types';
import { db } from '../../server/utils/db';
import { request } from './api';

export const address = {
  fullName: 'Casey Customer',
  street: '42 Quality Street',
  city: 'Testville',
  zip: '10001',
  country: 'United States',
  phone: '+1 555 0123',
};

export const payment = {
  cardholder: 'Casey Customer',
  cardNumber: '4242 4242 4242 4242',
  expiry: '12/99',
  cvc: '123',
};

export const checkout = { shippingAddress: address, deliveryMethod: 'standard', payment };

/** Gives a product known values, so tests do not depend on the seed data. */
export const setProduct = (id: number, values: Partial<(typeof db.products)[number]>) =>
  Object.assign(
    db.products.find((p) => p.id === id)!,
    values,
  );

export const addToCart = (token: string, productId: number, quantity = 1) =>
  request('post', '/api/cart/items', { token, body: { productId, quantity } });

/** Fills the cart with one product and places an order. */
export const placeOrder = async (
  token: string,
  { productId = 1, quantity = 1, ...body }: Record<string, unknown> = {},
) => {
  await addToCart(token, productId as number, quantity as number);
  const res = await request<Order>('post', '/api/orders', { token, body: { ...checkout, ...body } });
  if (res.status !== 201) throw new Error(`Order failed: ${JSON.stringify(res.body)}`);
  return res.body;
};
