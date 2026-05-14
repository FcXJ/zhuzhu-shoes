import { Router } from 'express'
import db from '../models/database.js'

const router = Router()

// Generate order number
function generateOrderNo() {
  const date = new Date()
  const prefix = `ZZ${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
  const random = String(Math.floor(Math.random() * 1000000)).padStart(6, '0')
  return `${prefix}${random}`
}

// Get all orders (admin)
router.get('/', (req, res) => {
  try {
    const { status, user_id, page = 1, limit = 10 } = req.query

    let where = 'WHERE 1=1'
    const params = []

    if (status) {
      where += ' AND o.status = ?'
      params.push(status)
    }
    if (user_id) {
      where += ' AND o.user_id = ?'
      params.push(user_id)
    }

    const offset = (page - 1) * limit
    const total = db.prepare(`SELECT COUNT(*) as total FROM orders o ${where}`).get(...params).total

    const orders = db.prepare(`
      SELECT o.*, u.nickname, u.phone as user_phone
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      ${where}
      ORDER BY o.created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, Number(limit), Number(offset))

    // Get order items for each order
    const ordersWithItems = orders.map(order => {
      const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id)
      return {
        ...order,
        items: items.map(item => ({ ...item, specs: JSON.parse(item.specs || '{}') }))
      }
    })

    res.json({
      data: ordersWithItems,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching orders:', error)
    res.status(500).json({ error: 'Failed to fetch orders' })
  }
})

// Get order by ID
router.get('/:id', (req, res) => {
  try {
    const order = db.prepare(`
      SELECT o.*, u.nickname, u.phone as user_phone
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      WHERE o.id = ?
    `).get(req.params.id)

    if (!order) {
      return res.status(404).json({ error: 'Order not found' })
    }

    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id)

    res.json({
      ...order,
      items: items.map(item => ({ ...item, specs: JSON.parse(item.specs || '{}') }))
    })
  } catch (error) {
    console.error('Error fetching order:', error)
    res.status(500).json({ error: 'Failed to fetch order' })
  }
})

// Create order
router.post('/', (req, res) => {
  try {
    const { user_id, receiver_name, receiver_phone, receiver_address, remark, items } = req.body

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order must have items' })
    }

    // Calculate total
    let total_amount = 0
    const itemsWithDetails = items.map(item => {
      const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.product_id)
      if (!product) {
        throw new Error(`Product ${item.product_id} not found`)
      }
      const price = product.price
      total_amount += price * item.quantity
      return {
        product_id: item.product_id,
        product_name: product.name,
        product_image: JSON.parse(product.images || '[]')[0] || '',
        price,
        quantity: item.quantity,
        specs: item.specs || {}
      }
    })

    const order_no = generateOrderNo()

    // Start transaction
    const createOrder = db.transaction(() => {
      const orderResult = db.prepare(`
        INSERT INTO orders (order_no, user_id, total_amount, receiver_name, receiver_phone, receiver_address, remark)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(order_no, user_id || null, total_amount, receiver_name, receiver_phone, receiver_address, remark || '')

      const order_id = orderResult.lastInsertRowid

      const insertItem = db.prepare(`
        INSERT INTO order_items (order_id, product_id, product_name, product_image, price, quantity, specs)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)

      itemsWithDetails.forEach(item => {
        insertItem.run(order_id, item.product_id, item.product_name, item.product_image, item.price, item.quantity, JSON.stringify(item.specs))

        // Update product sales and stock
        db.prepare('UPDATE products SET sales = sales + ? WHERE id = ?').run(item.quantity, item.product_id)
        db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(item.quantity, item.product_id)
      })

      return order_id
    })

    const order_id = createOrder()

    // Clear cart if user is logged in
    if (user_id) {
      db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(user_id)
    }

    res.json({ id: order_id, order_no, message: 'Order created successfully' })
  } catch (error) {
    console.error('Error creating order:', error)
    res.status(500).json({ error: error.message || 'Failed to create order' })
  }
})

// Update order status (admin)
router.put('/:id/status', (req, res) => {
  try {
    const { status } = req.body
    const validStatuses = ['pending', 'paid', 'shipped', 'completed', 'cancelled']

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' })
    }

    db.prepare('UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(status, req.params.id)

    res.json({ message: 'Order status updated successfully' })
  } catch (error) {
    console.error('Error updating order status:', error)
    res.status(500).json({ error: 'Failed to update order status' })
  }
})

// Update express info (admin)
router.put('/:id/express', (req, res) => {
  try {
    const { express_company, express_no } = req.body
    db.prepare('UPDATE orders SET express_company = ?, express_no = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(express_company, express_no, req.params.id)
    res.json({ message: 'Express info updated successfully' })
  } catch (error) {
    console.error('Error updating express info:', error)
    res.status(500).json({ error: 'Failed to update express info' })
  }
})

export default router
