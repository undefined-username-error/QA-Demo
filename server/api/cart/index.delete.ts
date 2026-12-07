/** DELETE /api/cart: empties the cart */
export default defineEventHandler((event) => {
  const user = requireUser(event)
  getCartMap(user.id).clear()
  return buildCart(user.id)
})
