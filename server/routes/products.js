import { Router } from 'express'
import db from '../models/database.js'

const router = Router()

// Get all products with filtering, pagination
router.get('/', (req, res) => {
  try {
    const {
      category_id,
      is_new,
      is_featured,
      min_price,
      max_price,
      keyword,
      sort = 'created_at',
      order = 'desc',
      page = 1,
      limit = 12
    } = req.query

    let where = "WHERE status = 'active'"
    const params = []

    if (category_id) {
      where += ' AND category_id = ?'
      params.push(category_id)
    }
    if (is_new) {
      where += ' AND is_new = 1'
    }
    if (is_featured) {
      where += ' AND is_featured = 1'
    }
    if (min_price) {
      where += ' AND price >= ?'
      params.push(min_price)
    }
    if (max_price) {
      where += ' AND price <= ?'
      params.push(max_price)
    }
    if (keyword) {
      where += ' AND (name LIKE ? OR description LIKE ?)'
      params.push(`%${keyword}%`, `%${keyword}%`)
    }

    const validSorts = ['created_at', 'price', 'sales', 'name']
    const sortField = validSorts.includes(sort) ? sort : 'created_at'
    const sortOrder = order === 'asc' ? 'ASC' : 'DESC'

    const offset = (page - 1) * limit

    const countStmt = db.prepare(`SELECT COUNT(*) as total FROM products ${where}`)
    const total = countStmt.get(...params).total

    const stmt = db.prepare(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ${where}
      ORDER BY p.${sortField} ${sortOrder}
      LIMIT ? OFFSET ?
    `)

    const products = stmt.all(...params, Number(limit), Number(offset))

    // Parse JSON fields
    const parsedProducts = products.map(p => ({
      ...p,
      images: JSON.parse(p.images || '[]'),
      sizes: JSON.parse(p.sizes || '[]'),
      colors: JSON.parse(p.colors || '[]')
    }))

    res.json({
      data: parsedProducts,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching products:', error)
    res.status(500).json({ error: 'Failed to fetch products' })
  }
})

// Get product by ID
router.get('/:id', (req, res) => {
  try {
    const product = db.prepare(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `).get(req.params.id)

    if (!product) {
      return res.status(404).json({ error: 'Product not found' })
    }

    res.json({
      ...product,
      images: JSON.parse(product.images || '[]'),
      sizes: JSON.parse(product.sizes || '[]'),
      colors: JSON.parse(product.colors || '[]')
    })
  } catch (error) {
    console.error('Error fetching product:', error)
    res.status(500).json({ error: 'Failed to fetch product' })
  }
})

// Create product (admin)
router.post('/', (req, res) => {
  try {
    const {
      name, category_id, price, original_price, images, description,
      materials, sizes, colors, stock, is_featured, is_new, status
    } = req.body

    const stmt = db.prepare(`
      INSERT INTO products (name, category_id, price, original_price, images, description,
        materials, sizes, colors, stock, is_featured, is_new, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    const result = stmt.run(
      name, category_id, price, original_price,
      JSON.stringify(images || []), description, materials,
      JSON.stringify(sizes || []), JSON.stringify(colors || []),
      stock || 0, is_featured ? 1 : 0, is_new ? 1 : 0, status || 'active'
    )

    res.json({ id: result.lastInsertRowid, message: 'Product created successfully' })
  } catch (error) {
    console.error('Error creating product:', error)
    res.status(500).json({ error: 'Failed to create product' })
  }
})

// Update product (admin)
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params
    const fields = []
    const values = []

    const allowedFields = [
      'name', 'category_id', 'price', 'original_price', 'images', 'description',
      'materials', 'sizes', 'colors', 'stock', 'is_featured', 'is_new', 'status'
    ]

    Object.keys(req.body).forEach(key => {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = ?`)
        if (['images', 'sizes', 'colors'].includes(key)) {
          values.push(JSON.stringify(req.body[key]))
        } else if (['is_featured', 'is_new'].includes(key)) {
          values.push(req.body[key] ? 1 : 0)
        } else {
          values.push(req.body[key])
        }
      }
    })

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' })
    }

    fields.push('updated_at = CURRENT_TIMESTAMP')
    values.push(id)

    const stmt = db.prepare(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`)
    stmt.run(...values)

    res.json({ message: 'Product updated successfully' })
  } catch (error) {
    console.error('Error updating product:', error)
    res.status(500).json({ error: 'Failed to update product' })
  }
})

// Delete product (admin)
router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id)
    res.json({ message: 'Product deleted successfully' })
  } catch (error) {
    console.error('Error deleting product:', error)
    res.status(500).json({ error: 'Failed to delete product' })
  }
})

export default router
