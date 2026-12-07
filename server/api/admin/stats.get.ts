/** GET /api/admin/stats (admin only): numbers for the dashboard */
export default defineEventHandler((event) => {
  requireAdmin(event)
  const activeOrders = db.orders.filter((o) => o.status !== 'cancelled')
  const revenue = round2(activeOrders.reduce((n, o) => n + o.total, 0))

  // Revenue per day for the last 7 days (for the sparkline)
  const days = [...Array(7)].map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return d.toISOString().slice(0, 10)
  })
  const revenueByDay = days.map((day) =>
    round2(activeOrders.filter((o) => o.createdAt.startsWith(day)).reduce((n, o) => n + o.total, 0)),
  )

  return {
    revenue,
    orderCount: db.orders.length,
    productCount: db.products.length,
    customerCount: db.users.filter((u) => u.role === 'customer').length,
    lowStock: db.products
      .filter((p) => p.stock > 0 && p.stock <= 3)
      .map((p) => ({ id: p.id, name: p.name, stock: p.stock })),
    outOfStock: db.products.filter((p) => p.stock === 0).length,
    revenueByDay: days.map((day, i) => ({ day, revenue: revenueByDay[i] })),
  }
})
