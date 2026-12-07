/** DELETE /api/wishlist/items/:productId */
export default defineEventHandler((event) => {
  const user = requireUser(event)
  if (!getWishlistSet(user.id).delete(parseId(event, 'productId'))) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'This product is not in your wishlist.' })
  }
  return buildWishlist(user.id)
})
