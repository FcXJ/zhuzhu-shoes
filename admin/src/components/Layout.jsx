import { Outlet, Link, useNavigate } from 'react-router-dom'
import { Layout as AntLayout, Menu, Avatar, Dropdown } from 'antd'
import { DashboardOutlined, ShoppingOutlined, FolderOutlined, ShoppingCartOutlined, UserOutlined, FileTextOutlined, PictureOutlined, LogoutOutlined } from '@ant-design/icons'

const { Header, Sider, Content } = AntLayout

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: <Link to="/">仪表盘</Link> },
  { key: '/products', icon: <ShoppingOutlined />, label: <Link to="/products">商品管理</Link> },
  { key: '/categories', icon: <FolderOutlined />, label: <Link to="/categories">分类管理</Link> },
  { key: '/orders', icon: <ShoppingCartOutlined />, label: <Link to="/orders">订单管理</Link> },
  { key: '/users', icon: <UserOutlined />, label: <Link to="/users">用户管理</Link> },
  { key: '/news', icon: <FileTextOutlined />, label: <Link to="/news">资讯管理</Link> },
  { key: '/banners', icon: <PictureOutlined />, label: <Link to="/banners">轮播管理</Link> }
]

export default function Layout() {
  const navigate = useNavigate()
  const location = pathname => window.location.pathname

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    navigate('/login')
  }

  const userMenu = {
    items: [
      { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout }
    ]
  }

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider theme="dark" width={220}>
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18, fontWeight: 600 }}>
          猪猪女鞋管理后台
        </div>
        <Menu theme="dark" mode="inline" selectedKey={location()} items={menuItems} />
      </Sider>
      <AntLayout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <Dropdown menu={userMenu} placement="bottomRight">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <Avatar style={{ backgroundColor: '#E8A0B4' }}>管理员</Avatar>
              <span>管理员</span>
            </div>
          </Dropdown>
        </Header>
        <Content style={{ padding: 24 }}>
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  )
}
