import { z } from 'zod'

const schema = z.object({
  firstName: z.string().trim().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().trim().min(2, 'Last name must be at least 2 characters'),
  email: z.string().trim().email('Email is invalid'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number'),
})

export default defineEventHandler(async (event) => {
  const body = await validateBody(event, schema)
  if (db.users.some((u) => u.email.toLowerCase() === body.email.toLowerCase())) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Conflict',
      message: 'An account with this email already exists.',
    })
  }
  const user = {
    id: db.nextUserId++,
    ...body,
    role: 'customer' as const,
    locked: false,
    phone: '',
    birthDate: null,
    newsletter: false,
    address: null,
    createdAt: new Date().toISOString(),
  }
  db.users.push(user)
  const token = createSession(user.id)
  setCookie(event, TOKEN_COOKIE, token, { httpOnly: false, sameSite: 'lax', path: '/' })
  setResponseStatus(event, 201)
  return { token, user: toPublicUser(user) }
})
