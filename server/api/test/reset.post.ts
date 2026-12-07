/**
 * POST /api/test/reset
 * Restores all seed data and logs everyone out. Meant for automated tests.
 * Disabled when ENABLE_TEST_API=false.
 */
export default defineEventHandler(() => {
  if (process.env.ENABLE_TEST_API === 'false') {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }
  resetDb()
  return { success: true, resetAt: new Date().toISOString() }
})
