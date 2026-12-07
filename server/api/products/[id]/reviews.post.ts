import { z } from 'zod'

const schema = z.object({
  rating: z.number().int().min(1, 'Rating must be between 1 and 5').max(5, 'Rating must be between 1 and 5'),
  comment: z
    .string()
    .trim()
    .min(5, 'Comment must be at least 5 characters')
    .max(500, 'Comment must be at most 500 characters'),
})

/** POST /api/products/:id/reviews (logged-in users) */
export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const product = findProduct(parseId(event))
  const body = await validateBody(event, schema)
  const review = {
    author: `${user.firstName} ${user.lastName.charAt(0)}.`,
    rating: body.rating,
    comment: body.comment,
    date: new Date().toISOString().slice(0, 10),
  }
  product.reviews.unshift(review)
  product.reviewCount = product.reviews.length
  product.rating = round2(product.reviews.reduce((n, r) => n + r.rating, 0) / product.reviews.length)
  setResponseStatus(event, 201)
  return review
})
