/** Only admins can open pages that use this middleware. */
export default defineNuxtRouteMiddleware(() => {
  const { isAdmin } = useAuth()
  if (!isAdmin.value) {
    return abortNavigation(createError({ statusCode: 403, statusMessage: 'You do not have access to this page.' }))
  }
})
