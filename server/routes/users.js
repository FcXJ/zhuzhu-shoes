import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../models/database.js'

const router = Router()
const JWT_SECRET = 'zhuzhu-shoes-secret-key-2024'

// Register
router.post('/register', (req, res) => {
  try {
    const { nickname, phone, password } = req.body

    if (!nickname || !phone || !password) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    // Check if phone exists
    const existing = db.prepare('SELECT id FROM users WHERE phone = ?').get(phone)
    if (existing) {
      return res.status(400).json({ error: 'Phone already registered' })
    }

    const hashedPassword = bcrypt.hashSync(password, 10)
    const result = db.prepare('INSERT INTO users (nickname, phone, password) VALUES (?, ?, ?)')
      .run(nickname, phone, hashedPassword)

    const token = jwt.sign({ id: result.lastInsertRowid, phone }, JWT_SECRET, { expiresIn: '7d' })

    res.json({
      id: result.lastInsertRowid,
      token,
      user: { id: result.lastInsertRowid, nickname, phone }
    })
  } catch (error) {
    console.error('Error registering:', error)
    res.status(500).json({ error: 'Failed to register' })
  }
})

// Login
router.post('/login', (req, res) => {
  try {
    const { phone, password } = req.body

    const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone)
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    if (!bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const token = jwt.sign({ id: user.id, phone: user.phone }, JWT_SECRET, { expiresIn: '7d' })

    res.json({
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        phone: user.phone,
        avatar: user.avatar
      }
    })
  } catch (error) {
    console.error('Error logging in:', error)
    res.status(500).json({ error: 'Failed to login' })
  }
})

// Get current user
router.get('/me', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' })
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, JWT_SECRET)

    const user = db.prepare('SELECT id, nickname, phone, avatar, created_at FROM users WHERE id = ?')
      .get(decoded.id)

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.json(user)
  } catch (error) {
    console.error('Error getting user:', error)
    res.status(401).json({ error: 'Invalid token' })
  }
})

// Update user profile
router.put('/me', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' })
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, JWT_SECRET)

    const { nickname, avatar } = req.body
    db.prepare('UPDATE users SET nickname = ?, avatar = ? WHERE id = ?')
      .run(nickname || '', avatar || '', decoded.id)

    res.json({ message: 'Profile updated successfully' })
  } catch (error) {
    console.error('Error updating profile:', error)
    res.status(500).json({ error: 'Failed to update profile' })
  }
})

// Get all users (admin)
router.get('/', (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query
    const offset = (page - 1) * limit
    const total = db.prepare('SELECT COUNT(*) as total FROM users').get().total

    const users = db.prepare(`
      SELECT u.id, u.nickname, u.phone, u.avatar, u.created_at,
        (SELECT COUNT(*) FROM orders WHERE user_id = u.id) as order_count,
        (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE user_id = u.id AND status != 'cancelled') as total_spent
      FROM users u
      ORDER BY u.created_at DESC
      LIMIT ? OFFSET ?
    `).all(Number(limit), Number(offset))

    res.json({
      data: users,
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) }
    })
  } catch (error) {
    console.error('Error fetching users:', error)
    res.status(500).json({ error: 'Failed to fetch users' })
  }
})

export default router
