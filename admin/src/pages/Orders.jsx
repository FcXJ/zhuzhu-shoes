import { useState, useEffect } from 'react'
import { Table, Select, Tag, Button } from 'antd'
import { Link } from 'react-router-dom'
import { EyeOutlined } from '@ant-design/icons'

const { Option } = Select
const statusMap = {
  pending: { text: '待付款', color: 'orange' },
  paid: { text: '待发货', color: 'blue' },
  shipped: { text: '已发货', color: 'cyan' },
  completed: { text: '已完成', color: 'green' },
  cancelled: { text: '已取消', color: 'default' }
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0 })
  const [status, setStatus] = useState('')

  useEffect(() => {
    fetchOrders()
  }, [status])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: pagination.page, limit: pagination.limit })
      if (status) params.set('status', status)

      const res = await fetch(`/api/orders?${params}`)
      const data = await res.json()
      setOrders(data.data || [])
      setPagination(prev => ({ ...prev, total: data.pagination?.total || 0 }))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { title: '订单号', dataIndex: 'order_no', key: 'order_no' },
    {
      title: '用户',
      key: 'user',
      render: (_, r) => r.nickname || <span style={{ color: '#999' }}>游客</span>
    },
    {
      title: '商品',
      key: 'items',
      render: (_, r) => r.items?.map(i => i.product_name).join(', ').substring(0, 30) + '...'
    },
    { title: '金额', dataIndex: 'total_amount', key: 'total_amount', render: a => `¥${a}` },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: s => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text}</Tag>
    },
    { title: '时间', dataIndex: 'created_at', key: 'created_at', render: d => new Date(d).toLocaleString() },
    {
      title: '操作',
      key: 'action',
      render: (_, r) => <Link to={`/orders/${r.id}`}><Button type="text" icon={<EyeOutlined />}>查看</Button></Link>
    }
  ]

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>订单管理</h1>

      <div style={{ background: '#fff', padding: 16, borderRadius: 8, marginBottom: 16 }}>
        <Select placeholder="筛选状态" allowClear style={{ width: 150 }} onChange={v => setStatus(v || '')}>
          {Object.entries(statusMap).map(([k, v]) => <Option key={k} value={k}>{v.text}</Option>)}
        </Select>
      </div>

      <Table
        columns={columns}
        dataSource={orders}
        rowKey="id"
        loading={loading}
        pagination={{
          current: pagination.page,
          total: pagination.total,
          pageSize: pagination.limit,
          onChange: page => setPagination(p => ({ ...p, page }))
        }}
      />
    </div>
  )
}
