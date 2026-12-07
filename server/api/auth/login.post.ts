import { z } from 'zod'

const schema = z.object({
  email: z.string({ message: 'Email is required' }).trim().min(1, 'Email is required').email('Email is invalid'),
  password: z.string({ message: 'Password is required' }).min(1, 'Password is required'),
})

export default defineEventHandler(async (event) => {
  const { email, password } = await validateBody(event, schema)
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase())

  if (!user || user.password !== password) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized', message: 'Invalid email or password.' })
  }
  if (user.locked) {
    throw createError({
      statusCode: 423,
      statusMessage: 'Locked',
      message: 'This account is locked. Please contact support.',
    })
  }

  const token = createSession(user.id)
  setCookie(event, TOKEN_COOKIE, token, { httpOnly: false, sameSite: 'lax', path: '/' })
  return { token, user: toPublicUser(user) }
})
