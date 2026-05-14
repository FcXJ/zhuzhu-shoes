import { Router } from 'express'
import db from '../models/database.js'

const router = Router()

// Get all categories
router.get('/', (req, res) => {
  try {
    const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order').all()
    res.json(categories)
  } catch (error) {
    console.error('Error fetching categories:', error)
    res.status(500).json({ error: 'Failed to fetch categories' })
  }
})

// Create category (admin)
router.post('/', (req, res) => {
  try {
    const { name, icon, sort_order } = req.body
    const stmt = db.prepare('INSERT INTO categories (name, icon, sort_order) VALUES (?, ?, ?)')
    const result = stmt.run(name, icon || '', sort_order || 0)
    res.json({ id: result.lastInsertRowid, message: 'Category created successfully' })
  } catch (error) {
    console.error('Error creating category:', error)
    res.status(500).json({ error: 'Failed to create category' })
  }
})

// Update category (admin)
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params
    const { name, icon, sort_order } = req.body
    db.prepare('UPDATE categories SET name = ?, icon = ?, sort_order = ? WHERE id = ?')
      .run(name, icon || '', sort_order || 0, id)
    res.json({ message: 'Category updated successfully' })
  } catch (error) {
    console.error('Error updating category:', error)
    res.status(500).json({ error: 'Failed to update category' })
  }
})

// Delete category (admin)
router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id)
    res.json({ message: 'Category deleted successfully' })
  } catch (error) {
    console.error('Error deleting category:', error)
    res.status(500).json({ error: 'Failed to delete category' })
  }
})

export default router
