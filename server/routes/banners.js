import { Router } from 'express'
import db from '../models/database.js'

const router = Router()

// Get all banners
router.get('/', (req, res) => {
  try {
    const banners = db.prepare("SELECT * FROM banners WHERE status = 'active' ORDER BY sort_order").all()
    res.json(banners)
  } catch (error) {
    console.error('Error fetching banners:', error)
    res.status(500).json({ error: 'Failed to fetch banners' })
  }
})

// Get all banners (admin, including inactive)
router.get('/all', (req, res) => {
  try {
    const banners = db.prepare('SELECT * FROM banners ORDER BY sort_order').all()
    res.json(banners)
  } catch (error) {
    console.error('Error fetching banners:', error)
    res.status(500).json({ error: 'Failed to fetch banners' })
  }
})

// Create banner (admin)
router.post('/', (req, res) => {
  try {
    const { image, link, title, sort_order, status } = req.body
    const result = db.prepare(`
      INSERT INTO banners (image, link, title, sort_order, status) VALUES (?, ?, ?, ?, ?)
    `).run(image, link || '', title || '', sort_order || 0, status || 'active')

    res.json({ id: result.lastInsertRowid, message: 'Banner created successfully' })
  } catch (error) {
    console.error('Error creating banner:', error)
    res.status(500).json({ error: 'Failed to create banner' })
  }
})

// Update banner (admin)
router.put('/:id', (req, res) => {
  try {
    const { image, link, title, sort_order, status } = req.body
    db.prepare(`
      UPDATE banners SET image = ?, link = ?, title = ?, sort_order = ?, status = ? WHERE id = ?
    `).run(image, link, title, sort_order, status, req.params.id)

    res.json({ message: 'Banner updated successfully' })
  } catch (error) {
    console.error('Error updating banner:', error)
    res.status(500).json({ error: 'Failed to update banner' })
  }
})

// Delete banner (admin)
router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM banners WHERE id = ?').run(req.params.id)
    res.json({ message: 'Banner deleted successfully' })
  } catch (error) {
    console.error('Error deleting banner:', error)
    res.status(500).json({ error: 'Failed to delete banner' })
  }
})

export default router
