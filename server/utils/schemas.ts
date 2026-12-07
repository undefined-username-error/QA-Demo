import { z } from 'zod'

export const categoryIds = ['laptops', 'desktops', 'monitors', 'components', 'peripherals', 'gaming', 'audio'] as const

export const productSchema = z.object({
  name: z.string().trim().min(3, 'Name must be at least 3 characters').max(80, 'Name must be at most 80 characters'),
  brand: z.string().trim().min(2, 'Brand is required'),
  category: z.enum(categoryIds, { message: 'Category is invalid' }),
  price: z
    .number({ message: 'Price must be a number' })
    .positive('Price must be greater than 0')
    .max(100000, 'Price is too high'),
  discount: z.number().int().min(0, 'Discount cannot be negative').max(90, 'Discount cannot exceed 90%').default(0),
  stock: z
    .number({ message: 'Stock must be a number' })
    .int('Stock must be a whole number')
    .min(0, 'Stock cannot be negative'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters'),
  specs: z.record(z.string(), z.string()).default({}),
  tags: z.array(z.string()).default([]),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a hex value like #3F51B5')
    .default('#3F51B5'),
  featured: z.boolean().default(false),
  rating: z.number().min(0).max(5).optional(),
})

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  street: z.string().trim().min(3, 'Street is required'),
  city: z.string().trim().min(2, 'City is required'),
  zip: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9 -]{3,10}$/, 'ZIP code is invalid'),
  country: z.string().trim().min(2, 'Country is required'),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,20}$/, 'Phone number is invalid'),
})
