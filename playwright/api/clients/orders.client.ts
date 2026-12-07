import type { Address } from '../schemas/common.schema';
import { orderSchema, ordersSchema, type DeliveryMethod, type OrderStatus } from '../schemas/order.schema';
import { BaseClient } from './base.client';

export interface Payment {
  cardholder: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
}

export interface NewOrder {
  shippingAddress: Address;
  deliveryMethod: DeliveryMethod;
  payment: Payment;
  couponCode?: string;
  notes?: string;
}

export class OrdersClient extends BaseClient {
  list = (params: { status?: OrderStatus } = {}) =>
    this.call('GET', '/api/orders', ordersSchema, { params: { ...params } });

  get = (id: string) => this.call('GET', `/api/orders/${id}`, orderSchema);

  create = (order: NewOrder) => this.call('POST', '/api/orders', orderSchema, { data: order });

  cancel = (id: string) => this.call('POST', `/api/orders/${id}/cancel`, orderSchema);

  setStatus = (id: string, status: OrderStatus) =>
    this.call('PATCH', `/api/orders/${id}/status`, orderSchema, { data: { status } });
}
