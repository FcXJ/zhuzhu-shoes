import { Router } from 'express'
import db from '../models/database.js'

const router = Router()

// Dashboard stats
router.get('/dashboard', (req, res) => {
  try {
    // Today's stats
    const today = new Date().toISOString().split('T')[0]
    const todayOrders = db.prepare(`
      SELECT COUNT(*) as count, COALESCE(SUM(total_amount), 0) as amount
      FROM orders WHERE DATE(created_at) = ?
    `).get(today)

    // Yesterday's orders for comparison
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    const yesterdayOrders = db.prepare(`
      SELECT COUNT(*) as count FROM orders WHERE DATE(created_at) = ?
    `).get(yesterday)

    // Total users
    const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get()

    // Total products
    const totalProducts = db.prepare("SELECT COUNT(*) as count FROM products WHERE status = 'active'").get()

    // Orders by status
    const ordersByStatus = db.prepare(`
      SELECT status, COUNT(*) as count FROM orders GROUP BY status
    `).all()

    // Last 7 days sales
    const last7Days = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(Date.now() - i * 86400000).toISOString().split('T')[0]
      const dayData = db.prepare(`
        SELECT COALESCE(SUM(total_amount), 0) as amount, COUNT(*) as orders
        FROM orders WHERE DATE(created_at) = ?
      `).get(date)
      last7Days.push({
        date,
        amount: dayData.amount,
        orders: dayData.orders
      })
    }

    // Top selling products
    const topProducts = db.prepare(`
      SELECT id, name, sales, price FROM products
      WHERE status = 'active' ORDER BY sales DESC LIMIT 5
    `).all()

    // Recent orders
    const recentOrders = db.prepare(`
      SELECT o.*, u.nickname FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC LIMIT 5
    `).all()

    res.json({
      today: {
        orders: todayOrders.count,
        amount: todayOrders.amount,
        orderChange: yesterdayOrders.count > 0
          ? Math.round((todayOrders.count - yesterdayOrders.count) / yesterdayOrders.count * 100)
          : 0
      },
      totals: {
        users: totalUsers.count,
        products: totalProducts.count
      },
      ordersByStatus,
      last7Days,
      topProducts,
      recentOrders
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    res.status(500).json({ error: 'Failed to fetch stats' })
  }
})

export default router
