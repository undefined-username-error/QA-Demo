import { z } from 'zod';

export const categorySchema = z.enum([
  'laptops',
  'desktops',
  'monitors',
  'components',
  'peripherals',
  'gaming',
  'audio',
]);

export const addressSchema = z.strictObject({
  fullName: z.string(),
  street: z.string(),
  city: z.string(),
  zip: z.string(),
  country: z.string(),
  phone: z.string(),
});

export const successSchema = z.strictObject({ success: z.literal(true) });

export const errorSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({ errors: z.array(z.object({ field: z.string(), message: z.string() })) }).optional(),
});

export const resetSchema = z.strictObject({ success: z.literal(true), resetAt: z.iso.datetime() });

export const healthSchema = z.strictObject({
  status: z.literal('ok'),
  uptimeSeconds: z.number(),
  timestamp: z.iso.datetime(),
});

export type Address = z.infer<typeof addressSchema>;
export type ErrorBody = z.infer<typeof errorSchema>;
