/** PUT /api/products/:id (admin only). Accepts a partial product. */
export default defineEventHandler(async (event) => {
  requireAdmin(event)
  const product = findProduct(parseId(event))
  const body = await validateBody(event, productSchema.partial())
  // Remove keys that zod filled with defaults but the client did not send
  const raw = (await readBody(event).catch(() => ({}))) ?? {}
  const changes = Object.fromEntries(Object.entries(body).filter(([key]) => key in raw))
  Object.assign(product, changes)
  return product
})
