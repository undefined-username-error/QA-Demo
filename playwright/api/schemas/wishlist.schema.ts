import { z } from 'zod';
import { productSchema } from './product.schema';

export const wishlistSchema = z.strictObject({ items: z.array(productSchema), itemCount: z.number().int() });

export type Wishlist = z.infer<typeof wishlistSchema>;
