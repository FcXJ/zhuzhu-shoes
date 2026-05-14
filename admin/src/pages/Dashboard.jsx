import { useState, useEffect } from 'react'
import { Row, Col, Card, Statistic, Table } from 'antd'
import { ShoppingOutlined, UserOutlined, ShoppingCartOutlined, RiseOutlined } from '@ant-design/icons'
import { Link } from 'react-router-dom'
import { Area } from '@ant-design/charts'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats/dashboard')
      const data = await res.json()
      setStats(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <Card loading />
  }

  const orderColumns = [
    { title: '订单号', dataIndex: 'order_no', key: 'order_no' },
    { title: '用户', dataIndex: 'nickname', key: 'nickname', render: n => n || '游客' },
    { title: '金额', dataIndex: 'total_amount', key: 'total_amount', render: a => `¥${a}` },
    { title: '状态', dataIndex: 'status', key: 'status' }
  ]

  const statusMap = { pending: '待付款', paid: '待发货', shipped: '已发货', completed: '已完成' }

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>仪表盘</h1>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="今日订单"
              value={stats?.today?.orders || 0}
              prefix={<ShoppingOutlined style={{ color: '#E8A0B4' }} />}
              suffix={stats?.today?.orderChange ? <span style={{ fontSize: 14, color: stats.today.orderChange >= 0 ? '#52c41a' : '#ff4d4f' }}><RiseOutlined /> {Math.abs(stats.today.orderChange)}%</span> : null}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="今日销售额"
              value={stats?.today?.amount || 0}
              prefix={<ShoppingCartOutlined style={{ color: '#E8A0B4' }} />}
              suffix="元"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总用户数"
              value={stats?.totals?.users || 0}
              prefix={<UserOutlined style={{ color: '#E8A0B4' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="商品总数"
              value={stats?.totals?.products || 0}
              prefix={<ShoppingOutlined style={{ color: '#E8A0B4' }} />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={24}>
          <Card title="近7天销售趋势">
            {stats?.last7Days && (
              <Area
                height={250}
                data={stats.last7Days.map(d => ({ date: d.date, 金额: d.amount }))}
                xField="date"
                yField="金额"
                smooth
                color="#E8A0B4"
              />
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="热销商品" extra={<Link to="/products">查看全部</Link>}>
            <Table
              columns={[
                { title: '商品', dataIndex: 'name', key: 'name' },
                { title: '销量', dataIndex: 'sales', key: 'sales' },
                { title: '价格', dataIndex: 'price', key: 'price', render: p => `¥${p}` }
              ]}
              dataSource={stats?.topProducts || []}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="近期订单" extra={<Link to="/orders">查看全部</Link>}>
            <Table
              columns={orderColumns}
              dataSource={stats?.recentOrders?.map(o => ({ ...o, status: statusMap[o.status] || o.status })) || []}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
