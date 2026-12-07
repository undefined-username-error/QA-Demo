/** DELETE /api/products/:id (admin only) */
export default defineEventHandler((event) => {
  requireAdmin(event)
  const id = parseId(event)
  findProduct(id)
  db.products = db.products.filter((p) => p.id !== id)
  for (const cart of db.carts.values()) cart.delete(id)
  for (const wishlist of db.wishlists.values()) wishlist.delete(id)
  setResponseStatus(event, 204)
  return null
})
