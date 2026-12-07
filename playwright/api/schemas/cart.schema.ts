import { z } from 'zod';
import { categorySchema } from './common.schema';

export const cartItemSchema = z.strictObject({
  productId: z.number().int(),
  name: z.string(),
  price: z.number(),
  quantity: z.number().int().min(1).max(10),
  lineTotal: z.number(),
  stock: z.number().int(),
  category: categorySchema,
  color: z.string(),
});

export const cartSchema = z.strictObject({
  items: z.array(cartItemSchema),
  itemCount: z.number().int(),
  subtotal: z.number(),
});

export const couponSchema = z.strictObject({ code: z.string(), percent: z.number(), description: z.string() });

export type Cart = z.infer<typeof cartSchema>;
export type Coupon = z.infer<typeof couponSchema>;
