import type { H3Event } from 'h3'
import type { Order, OrderStatus } from '#shared/types'

/** Finds an order the current user is allowed to see. */
export const findOrderFor = (event: H3Event) => {
  const user = requireUser(event)
  const id = getRouterParam(event, 'id')
  const order = db.orders.find((o) => o.id === id)
  // Return 404 (not 403) for other users' orders, so order ids cannot be probed
  if (!order || (user.role !== 'admin' && order.userId !== user.id)) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found', message: `Order ${id} not found.` })
  }
  return { user, order }
}

/** Changes the status and records it in the history. Cancelling puts the items back in stock. */
export const setOrderStatus = (order: Order, status: OrderStatus) => {
  order.status = status
  order.history.push({ status, date: new Date().toISOString() })
  if (status !== 'cancelled') return
  for (const item of order.items) {
    const product = db.products.find((p) => p.id === item.productId)
    if (product) product.stock += item.quantity
  }
}
