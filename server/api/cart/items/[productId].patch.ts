import { z } from 'zod'

const schema = z.object({
  quantity: z.number().int().min(1, 'Quantity must be at least 1').max(10, 'You can add at most 10 of one item'),
})

/** PATCH /api/cart/items/:productId: sets the quantity */
export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const productId = parseId(event, 'productId')
  const cart = getCartMap(user.id)
  if (!cart.has(productId)) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'This product is not in your cart.' })
  }
  const { quantity } = await validateBody(event, schema)
  const product = findProduct(productId)
  if (quantity > product.stock) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Conflict',
      message: `Only ${product.stock} of ${product.name} in stock.`,
    })
  }
  cart.set(productId, quantity)
  return buildCart(user.id)
})
