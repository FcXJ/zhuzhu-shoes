import initSqlJs from 'sql.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import bcrypt from 'bcryptjs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dbPath = path.join(__dirname, '../../database/zhuzhu.db')

let db = null

export async function initDatabase() {
  const SQL = await initSqlJs()

  // Load existing database or create new one
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath)
    db = new SQL.Database(buffer)
  } else {
    db = new SQL.Database()
  }

  // Enable foreign keys
  db.run('PRAGMA foreign_keys = ON')

  // Create tables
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
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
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

  db.run(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      session_id TEXT,
      product_id INTEGER,
      quantity INTEGER DEFAULT 1,
      specs TEXT DEFAULT '{}',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      session_id TEXT,
      product_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `)

  // Seed initial data
  seedInitialData()

  // Save to file periodically
  setInterval(() => saveDatabase(), 30000)

  console.log('Database initialized')
  return db
}

function saveDatabase() {
  if (db) {
    const data = db.export()
    const buffer = Buffer.from(data)
    fs.writeFileSync(dbPath, buffer)
  }
}

export function seedInitialData() {
  // Check if categories exist
  const catCount = db.exec('SELECT COUNT(*) as count FROM categories')[0]?.values[0][0] || 0

  if (catCount === 0) {
    const categories = [
      ['高跟鞋', 'heels', 1],
      ['凉鞋', 'sandals', 2],
      ['靴子', 'boots', 3],
      ['运动鞋', 'sneakers', 4],
      ['平底鞋', 'flats', 5],
      ['包包', 'bags', 6]
    ]
    categories.forEach(cat => {
      db.run('INSERT INTO categories (name, icon, sort_order) VALUES (?, ?, ?)', cat)
    })
  }

  // Check if products exist
  const prodCount = db.exec('SELECT COUNT(*) as count FROM products')[0]?.values[0][0] || 0

  if (prodCount === 0) {
    const products = [
      ['经典尖头细高跟鞋', 1, 899, 1299, '["https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600","https://images.unsplash.com/photo-1560343090-f0409e92791a?w=600"]', '采用优质羊皮制作，经典尖头设计，细跟设计展现优雅气质。适合商务场合和正式宴会。', '鞋面：羊皮 内里：猪皮 鞋底：橡胶', '35,36,37,38,39,40', '黑色,米色,红色', 50, 128, 1, 0],
      ['简约时尚粗跟鞋', 1, 699, 899, '["https://images.unsplash.com/photo-1596703263926-eb0762ee17e4?w=600"]', '简约大方的一字带粗跟设计，行走舒适又时髦。', '鞋面：合成皮 内里：织物 鞋底：EVA', '35,36,37,38,39', '黑色,白色,粉色', 80, 96, 1, 1],
      ['丝绒蝴蝶结高跟鞋', 1, 1099, 1499, '["https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=600"]', '优雅丝绒面料搭配精致蝴蝶结，尽显名媛气质。', '鞋面：丝绒 内里：羊皮 鞋底：橡胶', '35,36,37,38', '酒红色,黑色,宝蓝色', 30, 45, 0, 1],
      ['罗马风绑带凉鞋', 2, 599, 799, '["https://images.unsplash.com/photo-1603487742131-4160ec999306?w=600"]', '时尚罗马风格绑带设计，露出纤细脚踝，度假必备。', '鞋面：真皮 鞋底：橡胶', '35,36,37,38,39,40', '棕色,黑色,裸色', 60, 89, 1, 0],
      ['一字带简约凉鞋', 2, 459, 599, '["https://images.unsplash.com/photo-1583241800698-e8ab01830a07?w=600"]', '极简一字带设计，经典百搭，夏日清凉之选。', '鞋面：PU 鞋底：橡胶', '35,36,37,38,39', '白色,黑色,金色', 100, 156, 0, 1],
      ['坡跟编织凉鞋', 2, 699, 899, '["https://images.unsplash.com/photo-1606902965551-dce093cda6e7?w=600"]', '手工编织坡跟凉鞋，舒适增高又时尚。', '鞋面：草编+PU 鞋底：橡胶', '35,36,37,38,39', '米色,棕色', 45, 67, 1, 0],
      ['过膝长筒靴', 3, 1299, 1699, '["https://images.unsplash.com/photo-1543287608-500f82c0e8d9?w=600"]', '弹力过膝长筒设计，修饰腿型，保暖又时髦。', '鞋面：弹力布+PU 鞋底：橡胶', '35,36,37,38', '黑色,深棕色', 25, 38, 1, 0],
      ['粗跟短靴', 3, 799, 999, '["https://images.unsplash.com/photo-1542840410-8e6f3e5c5c4a?w=600"]', '经典粗跟短靴，百搭不过时，适合秋冬季节。', '鞋面：真皮 内里：绒毛 鞋底：橡胶', '35,36,37,38,39', '黑色,栗色,灰色', 55, 112, 1, 1],
      ['时尚袜靴', 3, 899, 1199, '["https://images.unsplash.com/photo-1551489186-cf8726f514f8?w=600"]', '针织袜靴设计，贴合脚踝，秋冬时尚首选。', '鞋面：弹力针织 鞋底：橡胶', '35,36,37,38', '黑色,浅灰色,焦糖色', 40, 29, 0, 1],
      ['厚底老爹鞋', 4, 799, 999, '["https://images.unsplash.com/photo-1558238512-6c1d3b5c7c2a?w=600"]', '复古老爹鞋款式，厚底设计增高又舒适。', '鞋面：网面+皮革 鞋底：EVA', '35,36,37,38,39,40', '白色,米色,黑色', 90, 234, 1, 0],
      ['经典小白鞋', 4, 499, 699, '["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"]', '简约白色帆布鞋面，经典百搭款式。', '鞋面：帆布 鞋底：橡胶', '35,36,37,38,39,40,41', '白色,黑色', 150, 456, 1, 1],
      ['增高跑步鞋', 4, 699, 899, '["https://images.unsplash.com/photo-1539185441755-769473a23570?w=600"]', '隐形内增高设计，轻盈透气，适合日常运动。', '鞋面：网面 鞋底：MD+橡胶', '35,36,37,38,39', '粉色,白色,黑色', 70, 167, 0, 0],
      ['尖头平底鞋', 5, 599, 799, '["https://images.unsplash.com/photo-1509721434272-b79147e0e708?w=600"]', '优雅尖头设计，舒适平底，通勤必备。', '鞋面：羊皮 内里：猪皮 鞋底：橡胶', '35,36,37,38,39', '黑色,米色,酒红色', 85, 198, 1, 0],
      ['圆头玛丽珍鞋', 5, 699, 899, '["https://images.unsplash.com/photo-1518049362265-d5b2a6467637?w=600"]', '复古玛丽珍款式，圆头设计可爱又舒适。', '鞋面：漆皮 内里：织物 鞋底：橡胶', '35,36,37,38', '黑色,红色,白色', 60, 134, 1, 1],
      ['流苏乐福鞋', 5, 759, 959, '["https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600"]', '精致流苏装饰，高级乐福鞋款式。', '鞋面：真皮 内里：羊皮 鞋底：橡胶', '35,36,37,38,39', '棕色,黑色,裸色', 50, 78, 0, 0],
      ['经典手提包', 6, 1299, 1699, '["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600"]', '简约大气的手提包，精选头层牛皮，容量适中。', '材质：头层牛皮 里料：涤纶', '', '黑色,棕色,酒红色', 40, 89, 1, 0],
      ['迷你斜挎包', 6, 699, 899, '["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600"]', '小巧精致的斜挎包，可爱百搭，适合约会出行。', '材质：PU皮革 里料：织物', '', '粉色,白色,黑色', 75, 156, 1, 1],
      ['大容量托特包', 6, 999, 1299, '["https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600"]', '通勤必备大容量托特包，分层设计更实用。', '材质：帆布+皮革配件 里料：涤纶', '', '米色,黑色,灰色', 55, 67, 0, 0]
    ]

    products.forEach(prod => {
      db.run(`
        INSERT INTO products (name, category_id, price, original_price, images, description, materials, sizes, colors, stock, sales, is_featured, is_new)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, prod)
    })
  }

  // Check if banners exist
  const bannerCount = db.exec('SELECT COUNT(*) as count FROM banners')[0]?.values[0][0] || 0

  if (bannerCount === 0) {
    const banners = [
      ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200', '/products', '春季新品首发', 1, 'active'],
      ['https://images.unsplash.com/photo-1561404713-57e6e8f11275?w=1200', '/products?category=1', '优雅高跟鞋系列', 2, 'active'],
      ['https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200', '/news/1', '会员专享折扣', 3, 'active']
    ]
    banners.forEach(banner => {
      db.run('INSERT INTO banners (image, link, title, sort_order, status) VALUES (?, ?, ?, ?, ?)', banner)
    })
  }

  // Check if news exist
  const newsCount = db.exec('SELECT COUNT(*) as count FROM news')[0]?.values[0][0] || 0

  if (newsCount === 0) {
    const news = [
      ['猪猪女鞋 2024 春季新品发布会圆满成功', 'news', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', '2024春季新品系列以"都市花园"为主题，融合自然元素与现代审美，为都市女性带来全新体验...', 1, 'published'],
      ['春日特惠：全场满500减100', 'promotion', 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800', '春意盎然，猪猪女鞋为您送上春日特惠！4月1日至4月30日，全场商品满500减100，多买多减...', 1, 'published'],
      ['如何选择适合你的高跟鞋', 'fashion', 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=800', '高跟鞋是每个都市女性的必备单品，但如何选择一双既美观又舒适的高跟鞋呢？本文将为您详细介绍...', 2, 'published']
    ]
    news.forEach(n => {
      db.run('INSERT INTO news (title, category, cover_image, content, sort_order, status) VALUES (?, ?, ?, ?, ?, ?)', n)
    })
  }

  // Create admin user
  const adminCount = db.exec("SELECT COUNT(*) as count FROM users WHERE phone = '13800138000'")[0]?.values[0][0] || 0

  if (adminCount === 0) {
    const hashedPassword = bcrypt.hashSync('admin123', 10)
    db.run("INSERT INTO users (nickname, phone, password, avatar) VALUES (?, ?, ?, ?)",
      ['管理员', '13800138000', hashedPassword, 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin'])
  }

  // Save after seeding
  saveDatabase()
}

// Helper functions to match better-sqlite3 API
export function prepare(sql) {
  return {
    run: (...params) => {
      db.run(sql, params)
      saveDatabase()
      return { lastInsertRowid: db.exec('SELECT last_insert_rowid()')[0]?.values[0][0] }
    },
    get: (...params) => {
      const stmt = db.prepare(sql)
      stmt.bind(params)
      if (stmt.step()) {
        const row = stmt.getAsObject()
        stmt.free()
        return row
      }
      stmt.free()
      return null
    },
    all: (...params) => {
      const results = []
      const stmt = db.prepare(sql)
      stmt.bind(params)
      while (stmt.step()) {
        results.push(stmt.getAsObject())
      }
      stmt.free()
      return results
    }
  }
}

export default { prepare, exec: (...args) => db.exec(...args), saveDatabase }
