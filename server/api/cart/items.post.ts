import { z } from 'zod'

const schema = z.object({
  productId: z.number({ message: 'productId must be a number' }).int().positive(),
  quantity: z
    .number()
    .int()
    .min(1, 'Quantity must be at least 1')
    .max(10, 'You can add at most 10 of one item')
    .default(1),
})

/** POST /api/cart/items: adds a product, or increases its quantity */
export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const { productId, quantity } = await validateBody(event, schema)
  const product = findProduct(productId)
  const cart = getCartMap(user.id)
  const newQuantity = (cart.get(productId) ?? 0) + quantity

  if (product.stock <= 0) {
    throw createError({ statusCode: 409, statusMessage: 'Conflict', message: `${product.name} is out of stock.` })
  }
  if (newQuantity > product.stock) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Conflict',
      message: `Only ${product.stock} of ${product.name} in stock.`,
    })
  }
  if (newQuantity > 10) {
    throw createError({ statusCode: 409, statusMessage: 'Conflict', message: 'You can add at most 10 of one item.' })
  }
  cart.set(productId, newQuantity)
  setResponseStatus(event, 201)
  return buildCart(user.id)
})
