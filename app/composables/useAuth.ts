import type { LoginResponse, PublicUser } from '#shared/types'

/** Holds the logged-in user. The session token is stored in the ts_token cookie by the API. */
export const useAuth = () => {
  const user = useState<PublicUser | null>('auth:user', () => null)
  const checked = useState('auth:checked', () => false)

  const isLoggedIn = computed(() => !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  /** Loads the current user once per page load, using the session cookie. */
  const fetchMe = async () => {
    if (checked.value) return user.value
    try {
      user.value = await $fetch<PublicUser>('/api/auth/me')
    } catch {
      user.value = null
    } finally {
      checked.value = true
    }
    return user.value
  }

  const login = async (email: string, password: string) => {
    const res = await $fetch<LoginResponse>('/api/auth/login', { method: 'POST', body: { email, password } })
    user.value = res.user
    checked.value = true
    return res.user
  }

  const register = async (body: { firstName: string; lastName: string; email: string; password: string }) => {
    const res = await $fetch<LoginResponse>('/api/auth/register', { method: 'POST', body })
    user.value = res.user
    checked.value = true
    return res.user
  }

  /** Logs out and opens the login page. After the next login the user returns to `redirect`. */
  const logout = async (redirect?: string) => {
    await $fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined)
    user.value = null
    useCart().reset()
    useWishlist().reset()
    await navigateTo(redirect ? { path: '/login', query: { redirect } } : '/login')
  }

  return { user, isLoggedIn, isAdmin, fetchMe, login, register, logout }
}
