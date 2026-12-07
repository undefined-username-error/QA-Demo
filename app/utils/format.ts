import type { Category, DeliveryMethod, OrderStatus } from '#shared/types'

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export const formatPrice = (value: number) => currency.format(value)

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

export const discountedPrice = (p: { price: number; discount: number }) =>
  Math.round(p.price * (1 - p.discount / 100) * 100) / 100

export const categoryIcons: Record<Category, string> = {
  laptops: 'mdi-laptop',
  desktops: 'mdi-desktop-tower',
  monitors: 'mdi-monitor',
  components: 'mdi-memory',
  peripherals: 'mdi-keyboard',
  gaming: 'mdi-controller',
  audio: 'mdi-headphones',
}

export const statusColors: Record<OrderStatus, string> = {
  pending: 'grey',
  paid: 'info',
  shipped: 'primary',
  delivered: 'success',
  cancelled: 'error',
}

export const statusIcons: Record<OrderStatus, string> = {
  pending: 'mdi-clock-outline',
  paid: 'mdi-credit-card-check-outline',
  shipped: 'mdi-truck-fast-outline',
  delivered: 'mdi-package-variant-closed-check',
  cancelled: 'mdi-close-circle-outline',
}

export const deliveryOptions: { value: DeliveryMethod; title: string; subtitle: string; icon: string }[] = [
  {
    value: 'standard',
    title: 'Standard delivery',
    subtitle: '3 to 5 business days. $9.99, free over $100.',
    icon: 'mdi-truck-outline',
  },
  {
    value: 'express',
    title: 'Express delivery',
    subtitle: 'Next business day. $24.99.',
    icon: 'mdi-truck-fast-outline',
  },
  { value: 'pickup', title: 'Store pickup', subtitle: 'Ready in 2 hours. Free.', icon: 'mdi-store-outline' },
]

/** Reads the readable message out of an API error thrown by $fetch. */
export const apiErrorMessage = (error: unknown, fallback = 'Something went wrong. Please try again.') => {
  const e = error as { data?: { message?: string }; message?: string }
  return e?.data?.message || fallback
}

/** True when the API says the user is not logged in, for example because the session has ended. */
export const isUnauthorized = (error: unknown) => (error as { statusCode?: number } | null)?.statusCode === 401

/** Reads per-field validation errors (422) returned by the API. */
export const apiFieldErrors = (error: unknown): Record<string, string> => {
  const e = error as { data?: { data?: { errors?: { field: string; message: string }[] } } }
  const out: Record<string, string> = {}
  for (const item of e?.data?.data?.errors ?? []) out[item.field] = item.message
  return out
}
