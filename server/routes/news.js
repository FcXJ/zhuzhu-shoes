import { Router } from 'express'
import db from '../models/database.js'

const router = Router()

// Get all news
router.get('/', (req, res) => {
  try {
    const { category, status = 'published', page = 1, limit = 10 } = req.query
    const offset = (page - 1) * limit

    let where = "WHERE status = ?"
    const params = [status]

    if (category) {
      where += ' AND category = ?'
      params.push(category)
    }

    const total = db.prepare(`SELECT COUNT(*) as total FROM news ${where}`).get(...params).total

    const news = db.prepare(`
      SELECT * FROM news ${where} ORDER BY sort_order, created_at DESC LIMIT ? OFFSET ?
    `).all(...params, Number(limit), Number(offset))

    res.json({
      data: news,
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) }
    })
  } catch (error) {
    console.error('Error fetching news:', error)
    res.status(500).json({ error: 'Failed to fetch news' })
  }
})

// Get news by ID
router.get('/:id', (req, res) => {
  try {
    const news = db.prepare('SELECT * FROM news WHERE id = ?').get(req.params.id)
    if (!news) {
      return res.status(404).json({ error: 'News not found' })
    }
    res.json(news)
  } catch (error) {
    console.error('Error fetching news:', error)
    res.status(500).json({ error: 'Failed to fetch news' })
  }
})

// Create news (admin)
router.post('/', (req, res) => {
  try {
    const { title, category, cover_image, content, sort_order, status } = req.body
    const result = db.prepare(`
      INSERT INTO news (title, category, cover_image, content, sort_order, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(title, category || 'news', cover_image || '', content || '', sort_order || 0, status || 'published')

    res.json({ id: result.lastInsertRowid, message: 'News created successfully' })
  } catch (error) {
    console.error('Error creating news:', error)
    res.status(500).json({ error: 'Failed to create news' })
  }
})

// Update news (admin)
router.put('/:id', (req, res) => {
  try {
    const { title, category, cover_image, content, sort_order, status } = req.body
    db.prepare(`
      UPDATE news SET title = ?, category = ?, cover_image = ?, content = ?, sort_order = ?, status = ?
      WHERE id = ?
    `).run(title, category, cover_image, content, sort_order, status, req.params.id)

    res.json({ message: 'News updated successfully' })
  } catch (error) {
    console.error('Error updating news:', error)
    res.status(500).json({ error: 'Failed to update news' })
  }
})

// Delete news (admin)
router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM news WHERE id = ?').run(req.params.id)
    res.json({ message: 'News deleted successfully' })
  } catch (error) {
    console.error('Error deleting news:', error)
    res.status(500).json({ error: 'Failed to delete news' })
  }
})

export default router
