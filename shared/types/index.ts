// Types shared by the front end (app/) and the API (server/).

export type Role = 'admin' | 'customer'

export interface Address {
  fullName: string
  street: string
  city: string
  zip: string
  country: string
  phone: string
}

export interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  role: Role
  locked: boolean
  phone: string
  birthDate: string | null
  newsletter: boolean
  address: Address | null
  createdAt: string
}

/** A user as returned by the API: never includes the password. */
export type PublicUser = User

export type Category = 'laptops' | 'desktops' | 'monitors' | 'components' | 'peripherals' | 'gaming' | 'audio'

export interface CategoryInfo {
  id: Category
  name: string
  icon: string
}

export interface Review {
  author: string
  rating: number
  comment: string
  date: string
}

export interface Product {
  id: number
  sku: string
  name: string
  brand: string
  category: Category
  price: number
  /** Percentage discount, 0 when the product is not on sale. */
  discount: number
  stock: number
  rating: number
  reviewCount: number
  description: string
  specs: Record<string, string>
  tags: string[]
  color: string
  featured: boolean
  reviews: Review[]
  createdAt: string
}

export interface CartItem {
  productId: number
  name: string
  price: number
  quantity: number
  lineTotal: number
  stock: number
  category: Category
  color: string
}

export interface Cart {
  items: CartItem[]
  itemCount: number
  subtotal: number
}

export interface Wishlist {
  /** The last one added comes first. */
  items: Product[]
  itemCount: number
}

export type DeliveryMethod = 'standard' | 'express' | 'pickup'
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled'

export interface OrderStatusEvent {
  status: OrderStatus
  date: string
}

export interface Order {
  id: string
  userId: number
  customerEmail: string
  items: CartItem[]
  subtotal: number
  discount: number
  couponCode: string | null
  shippingCost: number
  total: number
  deliveryMethod: DeliveryMethod
  shippingAddress: Address
  paymentLast4: string
  status: OrderStatus
  history: OrderStatusEvent[]
  notes: string
  createdAt: string
}

export interface Coupon {
  code: string
  percent: number
  description: string
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface LoginResponse {
  token: string
  user: PublicUser
}

export interface ApiError {
  statusCode: number
  statusMessage: string
  message: string
  data?: unknown
}
