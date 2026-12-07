export default defineEventHandler(() =>
  categories.map((c) => ({ ...c, productCount: db.products.filter((p) => p.category === c.id).length })),
)
