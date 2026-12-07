import { randomUUID } from 'node:crypto'
import type { H3Event } from 'h3'
import type { Cart, CartItem, Order, Product, PublicUser, Wishlist } from '#shared/types'
import { seedProducts, seedUsers, type SeedUser } from './seed'

/**
 * A tiny in-memory "database". It lives as long as the server process.
 * There is no real database on purpose: call POST /api/test/reset to
 * restore the seed data between test runs.
 */
interface Db {
  users: SeedUser[]
  products: Product[]
  /** userId -> productId -> quantity */
  carts: Map<number, Map<number, number>>
  /** userId -> productIds */
  wishlists: Map<number, Set<number>>
  orders: Order[]
  /** token -> userId */
  sessions: Map<string, number>
  nextProductId: number
  nextUserId: number
  nextOrderNumber: number
}

const createDb = (): Db => {
  const products = seedProducts()
  const users = seedUsers()
  return {
    users,
    products,
    carts: new Map(),
    wishlists: new Map(),
    orders: [],
    sessions: new Map(),
    nextProductId: products.length + 1,
    nextUserId: users.length + 1,
    nextOrderNumber: 1001,
  }
}

export const db: Db = createDb()

export const resetDb = () => {
  Object.assign(db, createDb())
}

export const TOKEN_COOKIE = 'ts_token'

export const round2 = (n: number) => Math.round(n * 100) / 100

/** Price after the product discount is applied. */
export const finalPrice = (p: Pick<Product, 'price' | 'discount'>) => round2(p.price * (1 - p.discount / 100))

export const toPublicUser = (u: SeedUser): PublicUser => {
  const { password: _password, ...rest } = u
  return { ...rest, address: rest.address ? { ...rest.address } : null }
}

export const createSession = (userId: number) => {
  const token = randomUUID()
  db.sessions.set(token, userId)
  return token
}

export const getToken = (event: H3Event): string | undefined => {
  const header = getHeader(event, 'authorization')
  if (header?.toLowerCase().startsWith('bearer ')) return header.slice(7).trim()
  return getCookie(event, TOKEN_COOKIE)
}

export const getCurrentUser = (event: H3Event): SeedUser | undefined => {
  const token = getToken(event)
  if (!token) return undefined
  const userId = db.sessions.get(token)
  return db.users.find((u) => u.id === userId)
}

export const requireUser = (event: H3Event): SeedUser => {
  const user = getCurrentUser(event)
  if (!user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized', message: 'You must be logged in.' })
  return user
}

export const requireAdmin = (event: H3Event): SeedUser => {
  const user = requireUser(event)
  if (user.role !== 'admin')
    throw createError({ statusCode: 403, statusMessage: 'Forbidden', message: 'Admin access required.' })
  return user
}

export const findProduct = (id: number): Product => {
  const product = db.products.find((p) => p.id === id)
  if (!product) throw createError({ statusCode: 404, statusMessage: 'Not Found', message: `Product ${id} not found.` })
  return product
}

export const getCartMap = (userId: number) => {
  let cart = db.carts.get(userId)
  if (!cart) {
    cart = new Map()
    db.carts.set(userId, cart)
  }
  return cart
}

export const buildCart = (userId: number): Cart => {
  const items: CartItem[] = []
  for (const [productId, quantity] of getCartMap(userId)) {
    const p = db.products.find((x) => x.id === productId)
    if (!p) continue
    const price = finalPrice(p)
    items.push({
      productId,
      name: p.name,
      price,
      quantity,
      lineTotal: round2(price * quantity),
      stock: p.stock,
      category: p.category,
      color: p.color,
    })
  }
  return {
    items,
    itemCount: items.reduce((n, i) => n + i.quantity, 0),
    subtotal: round2(items.reduce((n, i) => n + i.lineTotal, 0)),
  }
}

export const getWishlistSet = (userId: number) => {
  let wishlist = db.wishlists.get(userId)
  if (!wishlist) {
    wishlist = new Set()
    db.wishlists.set(userId, wishlist)
  }
  return wishlist
}

export const buildWishlist = (userId: number): Wishlist => {
  const items = [...getWishlistSet(userId)].reverse().map(findProduct)
  return { items, itemCount: items.length }
}

export const parseId = (event: H3Event, name = 'id') => {
  const id = Number(getRouterParam(event, name))
  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Bad Request', message: `Invalid ${name}.` })
  }
  return id
}

/** Validates a request body with a zod schema and returns a readable 422 error on failure. */
export const validateBody = async <T>(
  event: H3Event,
  schema: {
    safeParse: (
      v: unknown,
    ) => { success: true; data: T } | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } }
  },
): Promise<T> => {
  const body = await readBody(event).catch(() => undefined)
  const result = schema.safeParse(body ?? {})
  if (!result.success) {
    const errors = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    throw createError({
      statusCode: 422,
      statusMessage: 'Unprocessable Entity',
      message: 'Validation failed.',
      data: { errors },
    })
  }
  return result.data
}

export const newOrderId = () => `ORD-${db.nextOrderNumber++}`
