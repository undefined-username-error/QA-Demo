import { z } from 'zod';
import { cartItemSchema } from './cart.schema';
import { addressSchema } from './common.schema';

export const orderStatusSchema = z.enum(['pending', 'paid', 'shipped', 'delivered', 'cancelled']);
export const deliveryMethodSchema = z.enum(['standard', 'express', 'pickup']);

export const orderSchema = z.strictObject({
  id: z.string().regex(/^ORD-\d+$/),
  userId: z.number().int(),
  customerEmail: z.email(),
  items: z.array(cartItemSchema).min(1),
  subtotal: z.number(),
  discount: z.number(),
  couponCode: z.string().nullable(),
  shippingCost: z.number(),
  total: z.number(),
  deliveryMethod: deliveryMethodSchema,
  shippingAddress: addressSchema,
  paymentLast4: z.string().regex(/^\d{4}$/),
  status: orderStatusSchema,
  history: z.array(z.strictObject({ status: orderStatusSchema, date: z.iso.datetime() })),
  notes: z.string(),
  createdAt: z.iso.datetime(),
});

export const ordersSchema = z.array(orderSchema);

export type Order = z.infer<typeof orderSchema>;
export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type DeliveryMethod = z.infer<typeof deliveryMethodSchema>;
