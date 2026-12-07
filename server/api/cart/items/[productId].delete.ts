/** DELETE /api/cart/items/:productId */
export default defineEventHandler((event) => {
  const user = requireUser(event)
  const productId = parseId(event, 'productId')
  const cart = getCartMap(user.id)
  if (!cart.delete(productId)) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'This product is not in your cart.' })
  }
  return buildCart(user.id)
})
