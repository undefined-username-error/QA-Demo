const publicPages = ['/login', '/register']

/** Every page needs a logged-in user, except login and register. */
export default defineNuxtRouteMiddleware(async (to) => {
  const { fetchMe, isLoggedIn } = useAuth()
  await fetchMe()

  if (publicPages.includes(to.path)) {
    if (isLoggedIn.value) return navigateTo('/')
    return
  }
  if (!isLoggedIn.value) {
    return navigateTo({ path: '/login', query: to.fullPath !== '/' ? { redirect: to.fullPath } : {} })
  }
})
