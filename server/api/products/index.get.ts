import { z } from 'zod'
import type { Paginated, Product } from '#shared/types'

const sortOptions = ['featured', 'price-asc', 'price-desc', 'rating', 'name', 'newest'] as const

const querySchema = z.object({
  search: z.string().trim().optional(),
  category: z.string().optional(),
  brand: z.union([z.string(), z.array(z.string())]).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  inStock: z.enum(['true', 'false']).optional(),
  onSale: z.enum(['true', 'false']).optional(),
  featured: z.enum(['true', 'false']).optional(),
  sort: z.enum(sortOptions).default('featured'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
})

/**
 * GET /api/products
 * Public. Supports search, filters, sorting and pagination.
 */
export default defineEventHandler((event): Paginated<Product> & { brands: string[] } => {
  const parsed = querySchema.safeParse(getQuery(event))
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: 'Invalid query parameters.',
      data: { errors: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })) },
    })
  }
  const q = parsed.data
  const brands = q.brand ? (Array.isArray(q.brand) ? q.brand : q.brand.split(',')).filter(Boolean) : []

  let items = db.products.filter((p) => {
    const price = finalPrice(p)
    if (q.search) {
      const s = q.search.toLowerCase()
      const haystack = [p.name, p.brand, p.description, ...p.tags].join(' ').toLowerCase()
      if (!haystack.includes(s)) return false
    }
    if (q.category && q.category !== 'all' && p.category !== q.category) return false
    if (brands.length && !brands.includes(p.brand)) return false
    if (q.minPrice !== undefined && price < q.minPrice) return false
    if (q.maxPrice !== undefined && price > q.maxPrice) return false
    if (q.minRating !== undefined && p.rating < q.minRating) return false
    if (q.inStock === 'true' && p.stock <= 0) return false
    if (q.onSale === 'true' && p.discount <= 0) return false
    if (q.featured === 'true' && !p.featured) return false
    return true
  })

  const sorters: Record<(typeof sortOptions)[number], (a: Product, b: Product) => number> = {
    featured: (a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id,
    'price-asc': (a, b) => finalPrice(a) - finalPrice(b),
    'price-desc': (a, b) => finalPrice(b) - finalPrice(a),
    rating: (a, b) => b.rating - a.rating,
    name: (a, b) => a.name.localeCompare(b.name),
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id,
  }
  items = [...items].sort(sorters[q.sort])

  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / q.limit))
  const start = (q.page - 1) * q.limit

  return {
    items: items.slice(start, start + q.limit),
    total,
    page: q.page,
    limit: q.limit,
    totalPages,
    brands: [...new Set(db.products.map((p) => p.brand))].sort(),
  }
})
