/** GET /api/orders: a customer sees their own orders, an admin sees all of them */
export default defineEventHandler((event) => {
  const user = requireUser(event)
  const { status } = getQuery(event)
  return db.orders.filter((o) => (user.role === 'admin' || o.userId === user.id) && (!status || o.status === status))
})
