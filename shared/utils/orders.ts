import type { OrderStatus } from '../types'

/** The statuses an order can move to. Delivered and cancelled orders are final. */
export const orderTransitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ['paid', 'cancelled'],
  paid: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
}
