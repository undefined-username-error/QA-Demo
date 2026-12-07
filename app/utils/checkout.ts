import type { Coupon } from '#shared/types'

/** Groups the digits by four: 4242 4242 4242 4242 */
export const formatCardNumber = (value: string) =>
  value
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ')

/** Adds the slash: 12/30 */
export const formatExpiry = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

export const couponDiscount = (subtotal: number, coupon: Pick<Coupon, 'percent'> | null) =>
  coupon ? Math.round(subtotal * coupon.percent) / 100 : 0

export const orderTotal = (subtotal: number, discount: number, shipping: number) =>
  Math.round((subtotal - discount + shipping) * 100) / 100
