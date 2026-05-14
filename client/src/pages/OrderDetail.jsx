import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Row, Col, Steps } from 'antd'
import './OrderDetail.css'

const statusMap = {
  pending: '待付款',
  paid: '待发货',
  shipped: '已发货',
  completed: '已完成',
  cancelled: '已取消'
}

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOrder()
  }, [id])

  const fetchOrder = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/orders/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setOrder(data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="order-detail container"><div className="loading">加载中...</div></div>
  }

  if (!order) {
    return <div className="order-detail container"><div className="loading">订单不存在</div></div>
  }

  const currentStep = {
    pending: 0,
    paid: 1,
    shipped: 2,
    completed: 3
  }[order.status] || 0

  return (
    <div className="order-detail container">
      <h1>订单详情</h1>

      <div className="order-header">
        <div className="order-no">订单号: {order.order_no}</div>
        <div className={`order-status status-${order.status}`}>{statusMap[order.status]}</div>
      </div>

      <Steps
        current={currentStep}
        items={[
          { title: '下单' },
          { title: '付款' },
          { title: '发货' },
          { title: '完成' }
        ]}
        className="order-steps"
      />

      <div className="order-content">
        <Row gutter={[32, 32]}>
          <Col xs={24} lg={16}>
            <div className="order-items">
              <h3>商品信息</h3>
              {order.items?.map(item => (
                <div key={item.id} className="order-item">
                  <img src={item.product_image || 'https://via.placeholder.com/80'} alt={item.product_name} />
                  <div className="item-info">
                    <div className="item-name">{item.product_name}</div>
                    <div className="item-specs">
                      {item.specs?.color && `颜色: ${item.specs.color}`}
                      {item.specs?.size && ` | 尺码: ${item.specs.size}`}
                    </div>
                  </div>
                  <div className="item-price">¥{item.price}</div>
                  <div className="item-qty">x{item.quantity}</div>
                  <div className="item-total">¥{(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>
          </Col>

          <Col xs={24} lg={8}>
            <div className="order-summary">
              <h3>订单金额</h3>
              <div className="summary-row">
                <span>商品总额</span>
                <span>¥{order.total_amount}</span>
              </div>
              <div className="summary-row">
                <span>运费</span>
                <span>¥0.00</span>
              </div>
              <div className="summary-row total">
                <span>实付金额</span>
                <span>¥{order.total_amount}</span>
              </div>
            </div>

            <div className="receiver-info">
              <h3>收货信息</h3>
              <p><strong>收货人:</strong> {order.receiver_name}</p>
              <p><strong>电话:</strong> {order.receiver_phone}</p>
              <p><strong>地址:</strong> {order.receiver_address}</p>
              {order.express_company && (
                <p><strong>物流:</strong> {order.express_company} {order.express_no}</p>
              )}
            </div>
          </Col>
        </Row>
      </div>

      <div className="back-link">
        <Link to="/user">返回我的订单</Link>
      </div>
    </div>
  )
}
