import { useState, useEffect } from 'react'
import { Table } from 'antd'

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0 })

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/users')
      const data = await res.json()
      setUsers(data.data || [])
      setPagination(prev => ({ ...prev, total: data.pagination?.total || 0 }))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    {
      title: '用户',
      key: 'user',
      render: (_, r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={r.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${r.nickname}`} style={{ width: 40, height: 40, borderRadius: '50%' }} />
          <div>
            <div>{r.nickname}</div>
            <div style={{ fontSize: 12, color: '#999' }}>{r.phone}</div>
          </div>
        </div>
      )
    },
    { title: '订单数', dataIndex: 'order_count', key: 'order_count' },
    { title: '消费金额', dataIndex: 'total_spent', key: 'total_spent', render: a => `¥${a || 0}` },
    { title: '注册时间', dataIndex: 'created_at', key: 'created_at', render: d => new Date(d).toLocaleString() }
  ]

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>用户管理</h1>
      <Table
        columns={columns}
        dataSource={users}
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
