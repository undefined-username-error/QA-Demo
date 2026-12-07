import { z } from 'zod'

const schema = z.object({ productId: z.number({ message: 'productId must be a number' }).int().positive() })

/** POST /api/wishlist/items: adds a product. Adding it again changes nothing. */
export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const { productId } = await validateBody(event, schema)
  getWishlistSet(user.id).add(findProduct(productId).id)
  setResponseStatus(event, 201)
  return buildWishlist(user.id)
})
