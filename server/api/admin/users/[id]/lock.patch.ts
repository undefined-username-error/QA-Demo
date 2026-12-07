import { z } from 'zod'

const schema = z.object({ locked: z.boolean({ message: 'locked must be true or false' }) })

/** PATCH /api/admin/users/:id/lock (admin only) */
export default defineEventHandler(async (event) => {
  const admin = requireAdmin(event)
  const id = parseId(event)
  const user = db.users.find((u) => u.id === id)
  if (!user) throw createError({ statusCode: 404, statusMessage: 'Not Found', message: `User ${id} not found.` })
  if (user.id === admin.id) {
    throw createError({ statusCode: 400, statusMessage: 'Bad Request', message: 'You cannot lock your own account.' })
  }
  const { locked } = await validateBody(event, schema)
  user.locked = locked
  if (locked) {
    for (const [token, userId] of db.sessions) if (userId === user.id) db.sessions.delete(token)
  }
  return toPublicUser(user)
})
