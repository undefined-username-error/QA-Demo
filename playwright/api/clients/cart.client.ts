import { cartSchema, couponSchema } from '../schemas/cart.schema';
import { BaseClient } from './base.client';

export class CartClient extends BaseClient {
  get = () => this.call('GET', '/api/cart', cartSchema);

  add = (productId: number, quantity = 1) =>
    this.call('POST', '/api/cart/items', cartSchema, { data: { productId, quantity } });

  update = (productId: number, quantity: number) =>
    this.call('PATCH', `/api/cart/items/${productId}`, cartSchema, { data: { quantity } });

  remove = (productId: number) => this.call('DELETE', `/api/cart/items/${productId}`, cartSchema);

  clear = () => this.call('DELETE', '/api/cart', cartSchema);

  validateCoupon = (code: string) => this.call('POST', '/api/coupons/validate', couponSchema, { data: { code } });
}
