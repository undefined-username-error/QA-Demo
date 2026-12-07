/** GET /api/orders/:id */
export default defineEventHandler((event) => findOrderFor(event).order)
