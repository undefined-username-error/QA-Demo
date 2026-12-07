import type { Cart } from '#shared/types'

const emptyCart = (): Cart => ({ items: [], itemCount: 0, subtotal: 0 })

/** Shared cart state, kept in sync with the /api/cart endpoints. */
export const useCart = () => {
  const cart = useState<Cart>('cart', emptyCart)
  const loading = useState('cart:loading', () => false)
  /** True when the last attempt to load the cart failed. */
  const error = useState('cart:error', () => false)

  const run = async (request: () => Promise<Cart>) => {
    loading.value = true
    try {
      cart.value = await request()
      return cart.value
    } finally {
      loading.value = false
    }
  }

  return {
    cart,
    loading,
    error,
    load: async () => {
      try {
        const loaded = await run(() => $fetch<Cart>('/api/cart'))
        error.value = false
        return loaded
      } catch (e) {
        error.value = true
        throw e
      }
    },
    add: (productId: number, quantity = 1) =>
      run(() => $fetch<Cart>('/api/cart/items', { method: 'POST', body: { productId, quantity } })),
    update: (productId: number, quantity: number) =>
      run(() => $fetch<Cart>(`/api/cart/items/${productId}`, { method: 'PATCH', body: { quantity } })),
    remove: (productId: number) => run(() => $fetch<Cart>(`/api/cart/items/${productId}`, { method: 'DELETE' })),
    clear: () => run(() => $fetch<Cart>('/api/cart', { method: 'DELETE' })),
    reset: () => {
      cart.value = emptyCart()
    },
  }
}
