import type { Wishlist } from '#shared/types'

const emptyWishlist = (): Wishlist => ({ items: [], itemCount: 0 })

/** Shared wishlist state, kept in sync with the /api/wishlist endpoints. */
export const useWishlist = () => {
  const wishlist = useState<Wishlist>('wishlist', emptyWishlist)

  const has = (productId: number) => wishlist.value.items.some((p) => p.id === productId)

  const load = async () => {
    wishlist.value = await $fetch<Wishlist>('/api/wishlist')
  }

  /** Adds or removes the product. Returns whether it is in the wishlist now. */
  const toggle = async (productId: number) => {
    wishlist.value = has(productId)
      ? await $fetch<Wishlist>(`/api/wishlist/items/${productId}`, { method: 'DELETE' })
      : await $fetch<Wishlist>('/api/wishlist/items', { method: 'POST', body: { productId } })
    return has(productId)
  }

  const reset = () => {
    wishlist.value = emptyWishlist()
  }

  return { wishlist, has, load, toggle, reset }
}
