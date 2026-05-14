import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Row, Col, Input, Button, message } from 'antd'
import { DeleteOutlined, PlusOutlined, MinusOutlined } from '@ant-design/icons'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import './Cart.css'

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, total, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [receiverName, setReceiverName] = useState('')
  const [receiverPhone, setReceiverPhone] = useState('')
  const [receiverAddress, setReceiverAddress] = useState('')
  const [remark, setRemark] = useState('')
  const [loading, setLoading] = useState(false)

  const handleCheckout = async () => {
    if (!user) {
      message.warning('请先登录')
      navigate('/login')
      return
    }

    if (!receiverName || !receiverPhone || !receiverAddress) {
      message.warning('请填写收货信息')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({
          user_id: user.id,
          receiver_name: receiverName,
          receiver_phone: receiverPhone,
          receiver_address: receiverAddress,
          remark,
          items: cart.map(item => ({
            product_id: item.product_id,
            quantity: item.quantity,
            specs: item.specs
          }))
        })
      })

      if (res.ok) {
        const data = await res.json()
        clearCart()
        message.success('下单成功！')
        navigate(`/order/${data.id}`)
      } else {
        throw new Error('Order failed')
      }
    } catch (err) {
      message.error('下单失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  if (cart.length === 0) {
    return (
      <div className="cart-page container">
        <div className="empty-cart">
          <h2>购物车是空的</h2>
          <p>快去挑选心仪的商品吧</p>
          <Link to="/products" className="btn-primary">去购物</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="cart-page container">
      <h1>购物车</h1>

      <Row gutter={[32, 32]}>
        <Col xs={24} lg={16}>
          <div className="cart-items">
            {cart.map(item => (
              <div key={`${item.product_id}-${JSON.stringify(item.specs)}`} className="cart-item">
                <Link to={`/products/${item.product_id}`} className="item-image">
                  <img src={item.image || 'https://via.placeholder.com/100'} alt={item.name} />
                </Link>
                <div className="item-info">
                  <Link to={`/products/${item.product_id}`} className="item-name">{item.name}</Link>
                  <p className="item-specs">
                    {item.specs.color && `颜色: ${item.specs.color}`}
                    {item.specs.size && ` | 尺码: ${item.specs.size}`}
                  </p>
                </div>
                <div className="item-price">¥{item.price}</div>
                <div className="item-quantity">
                  <button onClick={() => updateQuantity(item.product_id, item.specs, item.quantity - 1)}>
                    <MinusOutlined />
                  </button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.product_id, item.specs, item.quantity + 1)}>
                    <PlusOutlined />
                  </button>
                </div>
                <div className="item-total">¥{(item.price * item.quantity).toFixed(2)}</div>
                <button className="item-remove" onClick={() => removeFromCart(item.product_id, item.specs)}>
                  <DeleteOutlined />
                </button>
              </div>
            ))}
          </div>
        </Col>

        <Col xs={24} lg={8}>
          <div className="checkout-form">
            <h3>收货信息</h3>
            <Input
              placeholder="收货人姓名"
              value={receiverName}
              onChange={e => setReceiverName(e.target.value)}
              style={{ marginBottom: 16 }}
            />
            <Input
              placeholder="联系电话"
              value={receiverPhone}
              onChange={e => setReceiverPhone(e.target.value)}
              style={{ marginBottom: 16 }}
            />
            <Input.TextArea
              placeholder="收货地址"
              value={receiverAddress}
              onChange={e => setReceiverAddress(e.target.value)}
              rows={2}
              style={{ marginBottom: 16 }}
            />
            <Input.TextArea
              placeholder="备注（选填）"
              value={remark}
              onChange={e => setRemark(e.target.value)}
              rows={2}
              style={{ marginBottom: 24 }}
            />

            <div className="order-summary">
              <div className="summary-row">
                <span>商品总数</span>
                <span>{cart.reduce((sum, item) => sum + item.quantity, 0)} 件</span>
              </div>
              <div className="summary-row total">
                <span>合计</span>
                <span>¥{total.toFixed(2)}</span>
              </div>
            </div>

            <Button type="primary" size="large" block onClick={handleCheckout} loading={loading}>
              提交订单
            </Button>
          </div>
        </Col>
      </Row>
    </div>
  )
}
