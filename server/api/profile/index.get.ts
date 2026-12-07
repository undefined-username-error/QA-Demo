/** GET /api/profile */
export default defineEventHandler((event) => toPublicUser(requireUser(event)))
