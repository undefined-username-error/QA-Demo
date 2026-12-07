/** POST /api/products (admin only) */
export default defineEventHandler(async (event) => {
  requireAdmin(event)
  const body = await validateBody(event, productSchema)
  const id = db.nextProductId++
  const product = {
    ...body,
    rating: body.rating ?? 0,
    id,
    sku: `TS-${body.category.slice(0, 3).toUpperCase()}-${String(id).padStart(4, '0')}`,
    reviews: [],
    reviewCount: 0,
    createdAt: new Date().toISOString(),
  }
  db.products.push(product)
  setResponseStatus(event, 201)
  return product
})
