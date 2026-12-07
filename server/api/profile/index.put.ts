import { z } from 'zod'

const schema = z.object({
  firstName: z.string().trim().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().trim().min(2, 'Last name must be at least 2 characters'),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?[0-9 ()-]{7,20})?$/, 'Phone number is invalid')
    .default(''),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Birth date must be YYYY-MM-DD')
    .nullable()
    .default(null),
  newsletter: z.boolean().default(false),
  address: addressSchema.nullable().default(null),
})

/** PUT /api/profile */
export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const body = await validateBody(event, schema)
  Object.assign(user, body)
  return toPublicUser(user)
})
