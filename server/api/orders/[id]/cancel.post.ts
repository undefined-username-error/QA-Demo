/** POST /api/orders/:id/cancel: only paid or pending orders can be cancelled */
export default defineEventHandler((event) => {
  const { order } = findOrderFor(event)
  if (!orderTransitions[order.status].includes('cancelled')) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Conflict',
      message: `An order that is ${order.status} cannot be cancelled.`,
    })
  }
  setOrderStatus(order, 'cancelled')
  return order
})
