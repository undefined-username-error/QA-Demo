import { z } from 'zod';
import { addressSchema } from './common.schema';

/** Strict on purpose: a leaked field such as the password fails the contract. */
export const userSchema = z.strictObject({
  id: z.number().int().positive(),
  email: z.email(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.enum(['admin', 'customer']),
  locked: z.boolean(),
  phone: z.string(),
  birthDate: z.string().nullable(),
  newsletter: z.boolean(),
  address: addressSchema.nullable(),
  createdAt: z.iso.datetime(),
});

export const loginSchema = z.strictObject({ token: z.uuid(), user: userSchema });

export const adminUsersSchema = z.array(userSchema.extend({ orderCount: z.number().int() }));

export type User = z.infer<typeof userSchema>;
export type LoginResponse = z.infer<typeof loginSchema>;
