/** GET /api/cart */
export default defineEventHandler((event) => buildCart(requireUser(event).id))
