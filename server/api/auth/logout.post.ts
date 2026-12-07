export default defineEventHandler((event) => {
  const token = getToken(event)
  if (token) db.sessions.delete(token)
  deleteCookie(event, TOKEN_COOKIE, { path: '/' })
  return { success: true }
})
