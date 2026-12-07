import { z } from 'zod'

const schema = z.object({
  status: z.enum(['pending', 'paid', 'shipped', 'delivered', 'cancelled'], { message: 'Status is invalid' }),
})

/** PATCH /api/orders/:id/status (admin only) */
export default defineEventHandler(async (event) => {
  requireAdmin(event)
  const { order } = findOrderFor(event)
  const { status } = await validateBody(event, schema)
  if (status === order.status) return order
  if (!orderTransitions[order.status].includes(status)) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Conflict',
      message: `An order that is ${order.status} cannot become ${status}.`,
    })
  }
  setOrderStatus(order, status)
  return order
})
