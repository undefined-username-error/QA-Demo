import { z } from 'zod'

const schema = z.object({ code: z.string().trim().min(1, 'Coupon code is required') })

/** POST /api/coupons/validate */
export default defineEventHandler(async (event) => {
  requireUser(event)
  const { code } = await validateBody(event, schema)
  const coupon = coupons.find((c) => c.code === code.toUpperCase())
  if (!coupon) throw createError({ statusCode: 404, statusMessage: 'Not Found', message: 'Coupon code is not valid.' })
  return coupon
})
