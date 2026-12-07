/** GET /api/admin/users (admin only) */
export default defineEventHandler((event) => {
  requireAdmin(event)
  return db.users.map((u) => ({
    ...toPublicUser(u),
    orderCount: db.orders.filter((o) => o.userId === u.id).length,
  }))
})
