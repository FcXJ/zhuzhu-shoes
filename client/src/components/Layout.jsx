import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Badge, Drawer } from 'antd'
import { ShoppingCartOutlined, UserOutlined, MenuOutlined } from '@ant-design/icons'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import './Layout.css'

export default function Layout() {
  const [categories, setCategories] = useState([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { count } = useCart()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(console.error)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="layout">
      {/* Header */}
      <header className="header">
        <div className="header-inner container">
          <Link to="/" className="logo">
            <img src="https://api.dicebear.com/7.x/initials/svg?seed=ZZ&backgroundColor=E8A0B4" alt="猪猪女鞋" />
            <span>猪猪女鞋</span>
          </Link>

          <nav className="nav-desktop">
            <Link to="/">首页</Link>
            <Link to="/products">全部商品</Link>
            {categories.slice(0, 6).map(cat => (
              <Link key={cat.id} to={`/products?category=${cat.id}`}>{cat.name}</Link>
            ))}
            <Link to="/story">品牌故事</Link>
            <Link to="/news">资讯</Link>
            <Link to="/contact">联系我们</Link>
          </nav>

          <div className="header-actions">
            <Link to="/cart" className="cart-btn">
              <Badge count={count} size="small">
                <ShoppingCartOutlined />
              </Badge>
            </Link>
            {user ? (
              <div className="user-menu">
                <Link to="/user">{user.nickname}</Link>
                <button onClick={handleLogout}>退出</button>
              </div>
            ) : (
              <Link to="/login" className="user-btn">
                <UserOutlined />
              </Link>
            )}
            <button className="menu-btn" onClick={() => setDrawerOpen(true)}>
              <MenuOutlined />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-inner container">
          <div className="footer-section">
            <h3>猪猪女鞋</h3>
            <p>优雅从脚开始，为都市女性提供高品质时尚女鞋</p>
            <div className="social-links">
              <a href="#" aria-label="微信">微信</a>
              <a href="#" aria-label="微博">微博</a>
              <a href="#" aria-label="小红书">小红书</a>
            </div>
          </div>

          <div className="footer-section">
            <h4>快速链接</h4>
            <ul>
              <li><Link to="/products">全部商品</Link></li>
              <li><Link to="/story">品牌故事</Link></li>
              <li><Link to="/news">资讯动态</Link></li>
              <li><Link to="/contact">联系我们</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>客户服务</h4>
            <ul>
              <li><a href="#">配送说明</a></li>
              <li><a href="#">退换货政策</a></li>
              <li><a href="#">支付方式</a></li>
              <li><a href="#">售后服务</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>联系方式</h4>
            <p>电话：400-888-8888</p>
            <p>邮箱：service@zhuzhushoes.com</p>
            <p>地址：上海市静安区南京西路1266号</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2024 猪猪女鞋 版权所有 | 沪ICP备12345678号</p>
        </div>
      </footer>

      {/* Mobile Drawer */}
      <Drawer
        title="菜单" placement="right" onClose={() => setDrawerOpen(false)} open={drawerOpen}
        width={280}
      >
        <nav className="nav-mobile">
          <Link to="/" onClick={() => setDrawerOpen(false)}>首页</Link>
          <Link to="/products" onClick={() => setDrawerOpen(false)}>全部商品</Link>
          {categories.map(cat => (
            <Link key={cat.id} to={`/products?category=${cat.id}`} onClick={() => setDrawerOpen(false)}>
              {cat.name}
            </Link>
          ))}
          <Link to="/story" onClick={() => setDrawerOpen(false)}>品牌故事</Link>
          <Link to="/news" onClick={() => setDrawerOpen(false)}>资讯</Link>
          <Link to="/contact" onClick={() => setDrawerOpen(false)}>联系我们</Link>
        </nav>
      </Drawer>
    </div>
  )
}
