import { z } from 'zod';
import { categorySchema } from './common.schema';

export const reviewSchema = z.strictObject({
  author: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string(),
  date: z.iso.date(),
});

export const productSchema = z.strictObject({
  id: z.number().int().positive(),
  sku: z.string().regex(/^TS-[A-Z]{3}-\d{4,}$/),
  name: z.string(),
  brand: z.string(),
  category: categorySchema,
  price: z.number().positive(),
  discount: z.number().int().min(0).max(90),
  stock: z.number().int().min(0),
  rating: z.number().min(0).max(5),
  reviewCount: z.number().int().min(0),
  description: z.string(),
  specs: z.record(z.string(), z.string()),
  tags: z.array(z.string()),
  color: z.string(),
  featured: z.boolean(),
  reviews: z.array(reviewSchema),
  createdAt: z.iso.datetime(),
});

export const productDetailSchema = productSchema.extend({ related: z.array(productSchema).max(4) });

export const productListSchema = z.strictObject({
  items: z.array(productSchema),
  total: z.number().int(),
  page: z.number().int(),
  limit: z.number().int(),
  totalPages: z.number().int(),
  brands: z.array(z.string()),
});

export const categoriesSchema = z.array(
  z.strictObject({ id: categorySchema, name: z.string(), icon: z.string(), productCount: z.number().int() }),
);

export type Product = z.infer<typeof productSchema>;
export type ProductList = z.infer<typeof productListSchema>;
export type Review = z.infer<typeof reviewSchema>;
