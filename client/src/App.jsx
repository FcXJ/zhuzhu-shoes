import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Story from './pages/Story'
import News from './pages/News'
import Contact from './pages/Contact'
import Cart from './pages/Cart'
import Login from './pages/Login'
import Register from './pages/Register'
import UserCenter from './pages/UserCenter'
import OrderDetail from './pages/OrderDetail'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="story" element={<Story />} />
        <Route path="news" element={<News />} />
        <Route path="news/:id" element={<News />} />
        <Route path="contact" element={<Contact />} />
        <Route path="cart" element={<Cart />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="user" element={<UserCenter />} />
        <Route path="order/:id" element={<OrderDetail />} />
      </Route>
    </Routes>
  )
}
