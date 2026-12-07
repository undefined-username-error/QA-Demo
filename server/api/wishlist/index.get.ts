/** GET /api/wishlist */
export default defineEventHandler((event) => buildWishlist(requireUser(event).id))
