import { z } from 'zod'
import type { Order } from '#shared/types'

const schema = z.object({
  shippingAddress: addressSchema,
  deliveryMethod: z.enum(['standard', 'express', 'pickup'], { message: 'Delivery method is invalid' }),
  payment: z.object({
    cardholder: z.string().trim().min(2, 'Cardholder name is required'),
    cardNumber: z.string().refine(isValidCardNumber, 'Card number is invalid'),
    expiry: z.string().refine((v) => isExpiryInFuture(v), 'Expiry date must be in MM/YY format and in the future'),
    cvc: z.string().regex(/^\d{3,4}$/, 'CVC must be 3 or 4 digits'),
  }),
  couponCode: z.string().trim().optional(),
  notes: z.string().max(300, 'Notes must be at most 300 characters').default(''),
})

/** POST /api/orders: places an order from the current cart */
export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const body = await validateBody(event, schema)
  const cart = buildCart(user.id)

  if (!cart.items.length) {
    throw createError({ statusCode: 400, statusMessage: 'Bad Request', message: 'Your cart is empty.' })
  }
  for (const item of cart.items) {
    if (item.quantity > item.stock) {
      throw createError({
        statusCode: 409,
        statusMessage: 'Conflict',
        message: `Only ${item.stock} of ${item.name} in stock.`,
      })
    }
  }

  let couponPercent = 0
  let couponCode: string | null = null
  if (body.couponCode) {
    const coupon = coupons.find((c) => c.code === body.couponCode!.toUpperCase())
    if (!coupon)
      throw createError({
        statusCode: 422,
        statusMessage: 'Unprocessable Entity',
        message: 'Coupon code is not valid.',
      })
    couponPercent = coupon.percent
    couponCode = coupon.code
  }

  if (body.payment.cardNumber.replace(/\s+/g, '') === DECLINED_CARD) {
    throw createError({ statusCode: 402, statusMessage: 'Payment Required', message: 'Your card was declined.' })
  }

  const discount = round2(cart.subtotal * (couponPercent / 100))
  const shipping = shippingCost(body.deliveryMethod, cart.subtotal - discount)
  const now = new Date().toISOString()

  const order: Order = {
    id: newOrderId(),
    userId: user.id,
    customerEmail: user.email,
    items: cart.items,
    subtotal: cart.subtotal,
    discount,
    couponCode,
    shippingCost: shipping,
    total: round2(cart.subtotal - discount + shipping),
    deliveryMethod: body.deliveryMethod,
    shippingAddress: body.shippingAddress,
    paymentLast4: body.payment.cardNumber.replace(/\s+/g, '').slice(-4),
    status: 'paid',
    history: [
      { status: 'pending', date: now },
      { status: 'paid', date: now },
    ],
    notes: body.notes,
    createdAt: now,
  }

  for (const item of cart.items) {
    const product = db.products.find((p) => p.id === item.productId)
    if (product) product.stock -= item.quantity
  }
  db.orders.unshift(order)
  getCartMap(user.id).clear()

  setResponseStatus(event, 201)
  return order
})
