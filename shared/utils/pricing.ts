import type { DeliveryMethod } from '../types'

export const FREE_SHIPPING_THRESHOLD = 100

export const shippingCost = (method: DeliveryMethod, subtotal: number) => {
  if (method === 'pickup') return 0
  if (method === 'express') return 24.99
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 9.99
}
