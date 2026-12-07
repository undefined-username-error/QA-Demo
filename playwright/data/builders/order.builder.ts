import type { NewOrder, Payment } from '../../api/clients/orders.client';
import { cards } from '../cards';
import { anAddress } from './address.builder';

export const aPayment = (overrides: Partial<Payment> = {}): Payment => ({
  cardholder: 'Taylor Tester',
  cardNumber: cards.valid,
  expiry: '12/99',
  cvc: '123',
  ...overrides,
});

export const anOrder = (overrides: Partial<NewOrder> = {}): NewOrder => ({
  shippingAddress: anAddress(),
  deliveryMethod: 'standard',
  payment: aPayment(),
  ...overrides,
});
