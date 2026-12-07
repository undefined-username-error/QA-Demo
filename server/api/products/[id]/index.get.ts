/** GET /api/products/:id */
export default defineEventHandler((event) => {
  const product = findProduct(parseId(event))
  const related = db.products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4)
  return { ...product, related }
})
