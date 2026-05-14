import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Tabs, Table, Empty } from 'antd'
import { UserOutlined, ShoppingOutlined, HeartOutlined } from '@ant-design/icons'
import { useAuth } from '../contexts/AuthContext'
import './UserCenter.css'

export default function UserCenter() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login')
    }
    if (user) {
      fetchOrders()
    }
  }, [user, authLoading])

  const fetchOrders = async () => {
    if (!user) return
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/orders?user_id=${user.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      setOrders(data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const statusMap = {
    pending: '待付款',
    paid: '待发货',
    shipped: '已发货',
    completed: '已完成',
    cancelled: '已取消'
  }

  const orderColumns = [
    {
      title: '订单号',
      dataIndex: 'order_no',
      key: 'order_no'
    },
    {
      title: '商品',
      dataIndex: 'items',
      key: 'items',
      render: items => items?.map(i => i.product_name).join(', ') || '-'
    },
    {
      title: '金额',
      dataIndex: 'total_amount',
      key: 'total_amount',
      render: amount => `¥${amount}`
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: status => <span className={`status ${status}`}>{statusMap[status]}</span>
    },
    {
      title: '时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: date => new Date(date).toLocaleDateString()
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Link to={`/order/${record.id}`}>查看详情</Link>
      )
    }
  ]

  if (authLoading || !user) {
    return <div className="user-center container"><div className="loading">加载中...</div></div>
  }

  return (
    <div className="user-center container">
      <div className="user-header">
        <div className="avatar">
          <img src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.nickname}`} alt={user.nickname} />
        </div>
        <div className="user-info">
          <h1>{user.nickname}</h1>
          <p>{user.phone}</p>
        </div>
      </div>

      <Tabs
        items={[
          {
            key: 'orders',
            label: <span><ShoppingOutlined /> 我的订单</span>,
            children: (
              <div className="orders-section">
                {orders.length > 0 ? (
                  <Table columns={orderColumns} dataSource={orders} rowKey="id" loading={loading} />
                ) : (
                  <Empty description="暂无订单" />
                )}
              </div>
            )
          },
          {
            key: 'profile',
            label: <span><UserOutlined /> 个人资料</span>,
            children: (
              <div className="profile-section">
                <div className="profile-item">
                  <label>昵称</label>
                  <span>{user.nickname}</span>
                </div>
                <div className="profile-item">
                  <label>手机号</label>
                  <span>{user.phone}</span>
                </div>
                <div className="profile-item">
                  <label>注册时间</label>
                  <span>{new Date(user.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            )
          }
        ]}
      />
    </div>
  )
}
