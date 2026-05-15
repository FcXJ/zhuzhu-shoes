// Vercel Serverless API - Single file API handler
import initSqlJs from 'sql.js'

let db = null
let dbInitPromise = null

async function getDb() {
  if (db) return db
  if (!dbInitPromise) {
    dbInitPromise = (async () => {
      const SQL = await initSqlJs()
      db = new SQL.Database()
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nickname TEXT NOT NULL,
          phone TEXT UNIQUE,
          password TEXT,
          avatar TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `)
      db.run(`
        CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          icon TEXT,
          sort_order INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `)
      db.run(`
        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          category_id INTEGER,
          price REAL NOT NULL,
          original_price REAL,
          images TEXT DEFAULT '[]',
          description TEXT,
          materials TEXT,
          sizes TEXT DEFAULT '[]',
          colors TEXT DEFAULT '[]',
          stock INTEGER DEFAULT 0,
          sales INTEGER DEFAULT 0,
          is_featured INTEGER DEFAULT 0,
          is_new INTEGER DEFAULT 0,
          status TEXT DEFAULT 'active',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (category_id) REFERENCES categories(id)
        )
      `)
      db.run(`
        CREATE TABLE IF NOT EXISTS orders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_no TEXT UNIQUE NOT NULL,
          user_id INTEGER,
          total_amount REAL NOT NULL,
          status TEXT DEFAULT 'pending',
          receiver_name TEXT,
          receiver_phone TEXT,
          receiver_address TEXT,
          express_company TEXT,
          express_no TEXT,
          remark TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id)
        )
      `)
      db.run(`
        CREATE TABLE IF NOT EXISTS order_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_id INTEGER NOT NULL,
          product_id INTEGER,
          product_name TEXT NOT NULL,
          product_image TEXT,
          price REAL NOT NULL,
          quantity INTEGER NOT NULL,
          specs TEXT DEFAULT '{}',
          FOREIGN KEY (order_id) REFERENCES orders(id)
        )
      `)
      db.run(`
        CREATE TABLE IF NOT EXISTS news (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          category TEXT DEFAULT 'news',
          cover_image TEXT,
          content TEXT,
          sort_order INTEGER DEFAULT 0,
          status TEXT DEFAULT 'published',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `)
      db.run(`
        CREATE TABLE IF NOT EXISTS banners (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          image TEXT NOT NULL,
          link TEXT,
          title TEXT,
          sort_order INTEGER DEFAULT 0,
          status TEXT DEFAULT 'active',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `)
      seedData()
      return db
    })()
  }
  return dbInitPromise
}

function bcryptHash(password) {
  // Simple hash for demo - use bcrypt on server
  let hash = 0
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return 'h' + Math.abs(hash).toString(16)
}

function bcryptCompare(password, hash) {
  return bcryptHash(password) === hash
}

function seedData() {
  if (db.exec('SELECT COUNT(*) FROM categories')[0]?.values[0][0] === 0) {
    const categories = [
      ['高跟鞋', 'heels', 1], ['凉鞋', 'sandals', 2], ['靴子', 'boots', 3],
      ['运动鞋', 'sneakers', 4], ['平底鞋', 'flats', 5], ['包包', 'bags', 6]
    ]
    categories.forEach(c => db.run('INSERT INTO categories (name, icon, sort_order) VALUES (?, ?, ?)', c))
  }

  if (db.exec('SELECT COUNT(*) FROM products')[0]?.values[0][0] === 0) {
    const products = [
      ['经典尖头细高跟鞋', 1, 899, 1299, '["https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600"]', '采用优质羊皮制作，经典尖头设计', '鞋面：羊皮', '35,36,37,38,39,40', '黑色,米色,红色', 50, 128, 1, 0],
      ['简约时尚粗跟鞋', 1, 699, 899, '["https://images.unsplash.com/photo-1596703263926-eb0762ee17e4?w=600"]', '简约大方的一字带粗跟设计', '鞋面：合成皮', '35,36,37,38,39', '黑色,白色,粉色', 80, 96, 1, 1],
      ['罗马风绑带凉鞋', 2, 599, 799, '["https://images.unsplash.com/photo-1603487742131-4160ec999306?w=600"]', '时尚罗马风格绑带设计', '鞋面：真皮', '35,36,37,38,39,40', '棕色,黑色,裸色', 60, 89, 1, 0],
      ['经典小白鞋', 4, 499, 699, '["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"]', '简约白色帆布鞋面', '鞋面：帆布', '35,36,37,38,39,40,41', '白色,黑色', 150, 456, 1, 1]
    ]
    products.forEach(p => db.run(`INSERT INTO products (name, category_id, price, original_price, images, description, materials, sizes, colors, stock, sales, is_featured, is_new) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`, p))
  }

  if (db.exec('SELECT COUNT(*) FROM banners')[0]?.values[0][0] === 0) {
    const banners = [
      ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200', '/products', '春季新品首发', 1],
      ['https://images.unsplash.com/photo-1561404713-57e6e8f11275?w=1200', '/products', '优雅高跟鞋系列', 2],
      ['https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200', '/news', '会员专享折扣', 3]
    ]
    banners.forEach(b => db.run('INSERT INTO banners (image, link, title, sort_order) VALUES (?, ?, ?, ?)', b))
  }

  if (db.exec("SELECT COUNT(*) FROM users WHERE phone = '13800138000'")[0]?.values[0][0] === 0) {
    const hash = bcryptHash('admin123')
    db.run("INSERT INTO users (nickname, phone, password, avatar) VALUES (?, ?, ?, ?)",
      ['管理员', '13800138000', hash, 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin'])
  }
}

function query(sql, params = []) {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const results = []
  while (stmt.step()) results.push(stmt.getAsObject())
  stmt.free()
  return results
}

function queryOne(sql, params = []) {
  const results = query(sql, params)
  return results[0] || null
}

function run(sql, params = []) {
  db.run(sql, params)
  return { lastInsertRowid: db.exec('SELECT last_insert_rowid()')[0]?.values[0][0] }
}

function generateOrderNo() {
  const d = new Date()
  return `ZZ${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}${String(Math.floor(Math.random()*1000000)).padStart(6,'0')}`
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    return res.status(200).end()
  }

  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  try {
    await getDb()
  } catch (err) {
    return res.status(500).json({ error: 'Database init failed', details: err.message })
  }

  const { path } = req.query
  const url = Array.isArray(path) ? path.join('/') : path || ''
  const method = req.method

  // Route handling
  try {
    // Categories
    if (url === 'categories' && method === 'GET') {
      return res.json(query('SELECT * FROM categories ORDER BY sort_order'))
    }

    // Banners
    if (url === 'banners' && method === 'GET') {
      return res.json(query("SELECT * FROM banners WHERE status = 'active' ORDER BY sort_order"))
    }

    // Products
    if (url === 'products' && method === 'GET') {
      const { category_id, is_new, is_featured, keyword, sort = 'created_at', order = 'desc', page = 1, limit = 12 } = req.query
      let where = "WHERE status = 'active'"
      const params = []

      if (category_id) { where += ' AND category_id = ?'; params.push(category_id) }
      if (is_new) { where += ' AND is_new = 1' }
      if (is_featured) { where += ' AND is_featured = 1' }
      if (keyword) { where += ' AND (name LIKE ? OR description LIKE ?)'; params.push(`%${keyword}%`, `%${keyword}%`) }

      const offset = (page - 1) * limit
      const total = query(`SELECT COUNT(*) FROM products ${where}`, params)[0]['COUNT(*)']
      const products = query(`SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ${where} ORDER BY p.${sort} ${order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC'} LIMIT ? OFFSET ?`, [...params, Number(limit), Number(offset)])

      return res.json({
        data: products.map(p => ({ ...p, images: JSON.parse(p.images || '[]'), sizes: JSON.parse(p.sizes || '[]'), colors: JSON.parse(p.colors || '[]') })),
        pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) }
      })
    }

    if (url.startsWith('products/') && method === 'GET') {
      const id = url.split('/')[1]
      const product = queryOne('SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?', [id])
      if (!product) return res.status(404).json({ error: 'Not found' })
      return res.json({ ...product, images: JSON.parse(product.images || '[]'), sizes: JSON.parse(product.sizes || '[]'), colors: JSON.parse(product.colors || '[]') })
    }

    // Orders
    if (url === 'orders' && method === 'GET') {
      const { user_id, status, page = 1, limit = 10 } = req.query
      let where = 'WHERE 1=1'
      const params = []
      if (status) { where += ' AND o.status = ?'; params.push(status) }
      if (user_id) { where += ' AND o.user_id = ?'; params.push(user_id) }

      const offset = (page - 1) * limit
      const total = query(`SELECT COUNT(*) FROM orders o ${where}`, params)[0]['COUNT(*)']
      const orders = query(`SELECT o.*, u.nickname FROM orders o LEFT JOIN users u ON o.user_id = u.id ${where} ORDER BY o.created_at DESC LIMIT ? OFFSET ?`, [...params, Number(limit), Number(offset)])

      const ordersWithItems = orders.map(order => ({
        ...order,
        items: query('SELECT * FROM order_items WHERE order_id = ?', [order.id]).map(i => ({ ...i, specs: JSON.parse(i.specs || '{}') }))
      }))

      return res.json({ data: ordersWithItems, pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) } })
    }

    if (url.startsWith('orders/') && method === 'GET') {
      const id = url.split('/')[1]
      const order = queryOne('SELECT o.*, u.nickname FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE o.id = ?', [id])
      if (!order) return res.status(404).json({ error: 'Not found' })
      const items = query('SELECT * FROM order_items WHERE order_id = ?', [id]).map(i => ({ ...i, specs: JSON.parse(i.specs || '{}') }))
      return res.json({ ...order, items })
    }

    if (url === 'orders' && method === 'POST') {
      const { user_id, receiver_name, receiver_phone, receiver_address, remark, items } = req.body
      if (!items?.length) return res.status(400).json({ error: 'No items' })

      let total = 0
      const itemsWithDetails = items.map(item => {
        const product = queryOne('SELECT * FROM products WHERE id = ?', [item.product_id])
        if (!product) throw new Error(`Product ${item.product_id} not found`)
        total += product.price * item.quantity
        return { ...item, product_name: product.name, product_image: JSON.parse(product.images || '[]')[0] || '', price: product.price }
      })

      const order_no = generateOrderNo()
      const { lastInsertRowid } = run('INSERT INTO orders (order_no, user_id, total_amount, receiver_name, receiver_phone, receiver_address, remark) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [order_no, user_id || null, total, receiver_name, receiver_phone, receiver_address, remark || ''])

      itemsWithDetails.forEach(item => {
        run('INSERT INTO order_items (order_id, product_id, product_name, product_image, price, quantity, specs) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [lastInsertRowid, item.product_id, item.product_name, item.product_image, item.price, item.quantity, JSON.stringify(item.specs || {})])
        run('UPDATE products SET sales = sales + ?, stock = stock - ? WHERE id = ?', [item.quantity, item.quantity, item.product_id])
      })

      return res.json({ id: lastInsertRowid, order_no })
    }

    if (url.match(/^orders\/\d+\/status$/) && method === 'PUT') {
      const id = url.split('/')[1]
      const { status } = req.body
      run('UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [status, id])
      return res.json({ message: 'Updated' })
    }

    // Users
    if (url === 'users/login' && method === 'POST') {
      const { phone, password } = req.body
      const user = queryOne('SELECT * FROM users WHERE phone = ?', [phone])
      if (!user) return res.status(401).json({ error: 'Invalid credentials' })
      if (!bcryptCompare(password, user.password)) return res.status(401).json({ error: 'Invalid credentials' })
      const token = Buffer.from(JSON.stringify({ id: user.id, phone: user.phone })).toString('base64')
      return res.json({ token, user: { id: user.id, nickname: user.nickname, phone: user.phone, avatar: user.avatar } })
    }

    if (url === 'users/register' && method === 'POST') {
      const { nickname, phone, password } = req.body
      const hash = bcryptHash(password)
      try {
        const { lastInsertRowid } = run('INSERT INTO users (nickname, phone, password) VALUES (?, ?, ?)', [nickname, phone, hash])
        const token = Buffer.from(JSON.stringify({ id: lastInsertRowid, phone })).toString('base64')
        return res.json({ id: lastInsertRowid, token, user: { id: lastInsertRowid, nickname, phone } })
      } catch (e) {
        return res.status(400).json({ error: 'Phone already registered' })
      }
    }

    if (url === 'users/me' && method === 'GET') {
      const token = req.headers.authorization?.replace('Bearer ', '')
      if (!token) return res.status(401).json({ error: 'No token' })
      try {
        const decoded = JSON.parse(Buffer.from(token, 'base64').toString())
        const user = queryOne('SELECT id, nickname, phone, avatar, created_at FROM users WHERE id = ?', [decoded.id])
        if (!user) return res.status(404).json({ error: 'User not found' })
        return res.json(user)
      } catch (e) {
        return res.status(401).json({ error: 'Invalid token' })
      }
    }

    // News
    if (url === 'news' && method === 'GET') {
      const { category, status = 'published', page = 1, limit = 10 } = req.query
      let where = 'WHERE status = ?'
      const params = [status]
      if (category) { where += ' AND category = ?'; params.push(category) }

      const offset = (page - 1) * limit
      const total = query(`SELECT COUNT(*) FROM news ${where}`, params)[0]['COUNT(*)']
      const news = query(`SELECT * FROM news ${where} ORDER BY sort_order, created_at DESC LIMIT ? OFFSET ?`, [...params, Number(limit), Number(offset)])

      return res.json({ data: news, pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / limit) } })
    }

    if (url.match(/^news\/\d+$/) && method === 'GET') {
      const id = url.split('/')[1]
      const news = queryOne('SELECT * FROM news WHERE id = ?', [id])
      if (!news) return res.status(404).json({ error: 'Not found' })
      return res.json(news)
    }

    // Stats
    if (url === 'stats/dashboard' && method === 'GET') {
      const today = new Date().toISOString().split('T')[0]
      const todayOrders = query(`SELECT COUNT(*) as count, SUM(total_amount) as amount FROM orders WHERE DATE(created_at) = ?`, [today])[0]

      const last7Days = []
      for (let i = 6; i >= 0; i--) {
        const date = new Date(Date.now() - i * 86400000).toISOString().split('T')[0]
        const dayData = query(`SELECT COALESCE(SUM(total_amount), 0) as amount, COUNT(*) as orders FROM orders WHERE DATE(created_at) = ?`, [date])[0]
        last7Days.push({ date, amount: dayData.amount || 0, orders: dayData.orders || 0 })
      }

      return res.json({
        today: { orders: todayOrders.count || 0, amount: todayOrders.amount || 0 },
        totals: { users: query('SELECT COUNT(*) FROM users')[0]['COUNT(*)'], products: query("SELECT COUNT(*) FROM products WHERE status = 'active'")[0]['COUNT(*)'] },
        ordersByStatus: query('SELECT status, COUNT(*) as count FROM orders GROUP BY status'),
        last7Days,
        topProducts: query('SELECT id, name, sales, price FROM products WHERE status = "active" ORDER BY sales DESC LIMIT 5'),
        recentOrders: query('SELECT o.*, u.nickname FROM orders o LEFT JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT 5')
      })
    }

    res.status(404).json({ error: 'Not found' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
}
