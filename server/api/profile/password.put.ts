import { z } from 'zod'

const schema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain an uppercase letter')
      .regex(/[0-9]/, 'Password must contain a number'),
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: 'New password must be different',
    path: ['newPassword'],
  })

/** PUT /api/profile/password */
export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const { currentPassword, newPassword } = await validateBody(event, schema)
  if (user.password !== currentPassword) {
    throw createError({ statusCode: 400, statusMessage: 'Bad Request', message: 'Current password is incorrect.' })
  }
  user.password = newPassword
  return { success: true }
})
