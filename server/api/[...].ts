/** Any unknown /api route returns a JSON 404 instead of an HTML page. */
export default defineEventHandler((event) => {
  throw createError({
    statusCode: 404,
    statusMessage: 'Not Found',
    message: `Route ${event.method} ${event.path} does not exist.`,
  })
})
