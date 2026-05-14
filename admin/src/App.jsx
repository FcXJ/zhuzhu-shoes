import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import ProductEdit from './pages/ProductEdit'
import Categories from './pages/Categories'
import Orders from './pages/Orders'
import OrderDetail from './pages/OrderDetail'
import Users from './pages/Users'
import News from './pages/News'
import NewsEdit from './pages/NewsEdit'
import Banners from './pages/Banners'
import { useState, useEffect } from 'react'

function ProtectedRoute({ children }) {
  const [isAuth, setIsAuth] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    setIsAuth(!!token)
  }, [])

  if (isAuth === null) return null
  if (!isAuth) return <Navigate to="/login" replace />

  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<ProductEdit />} />
        <Route path="products/:id" element={<ProductEdit />} />
        <Route path="categories" element={<Categories />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="users" element={<Users />} />
        <Route path="news" element={<News />} />
        <Route path="news/new" element={<NewsEdit />} />
        <Route path="news/:id" element={<NewsEdit />} />
        <Route path="banners" element={<Banners />} />
      </Route>
    </Routes>
  )
}
