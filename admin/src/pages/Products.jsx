import { useState, useEffect } from 'react'
import { Table, Button, Input, Select, Space, Tag, Modal, message } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { Link, useNavigate } from 'react-router-dom'

const { Option } = Select
const statusMap = { active: '上架', inactive: '下架' }

export default function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0 })
  const [filters, setFilters] = useState({ category: '', keyword: '', status: '' })

  useEffect(() => {
    fetchCategories()
    fetchProducts()
  }, [filters])

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories')
      const data = await res.json()
      setCategories(data)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: pagination.page, limit: pagination.limit })
      if (filters.category) params.set('category_id', filters.category)
      if (filters.keyword) params.set('keyword', filters.keyword)
      if (filters.status) params.set('status', filters.status)

      const res = await fetch(`/api/products?${params}`)
      const data = await res.json()
      setProducts(data.data || [])
      setPagination(prev => ({ ...prev, total: data.pagination?.total || 0 }))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    Modal.confirm({ title: '确认删除', content: '删除后无法恢复，确认删除？', onOk: async () => {
      try {
        await fetch(`/api/products/${id}`, { method: 'DELETE' })
        message.success('删除成功')
        fetchProducts()
      } catch (err) {
        message.error('删除失败')
      }
    }})
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    {
      title: '商品',
      key: 'product',
      render: (_, r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={JSON.parse(r.images || '[]')[0] || 'https://via.placeholder.com/40'} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }} />
          <div>
            <div>{r.name}</div>
            <div style={{ fontSize: 12, color: '#999' }}>{r.category_name}</div>
          </div>
        </div>
      )
    },
    { title: '价格', dataIndex: 'price', key: 'price', render: p => `¥${p}` },
    { title: '原价', dataIndex: 'original_price', key: 'original_price', render: p => p ? `¥${p}` : '-' },
    { title: '库存', dataIndex: 'stock', key: 'stock' },
    { title: '销量', dataIndex: 'sales', key: 'sales' },
    {
      title: '标签',
      key: 'tags',
      render: (_, r) => (
        <>
          {r.is_new && <Tag color="pink">新品</Tag>}
          {r.is_featured && <Tag color="gold">推荐</Tag>}
        </>
      )
    },
    { title: '状态', dataIndex: 'status', key: 'status', render: s => <Tag>{statusMap[s]}</Tag> },
    {
      title: '操作',
      key: 'action',
      render: (_, r) => (
        <Space>
          <Link to={`/products/${r.id}`}><EditOutlined /></Link>
          <DeleteOutlined style={{ color: '#ff4d4f', cursor: 'pointer' }} onClick={() => handleDelete(r.id)} />
        </Space>
      )
    }
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>商品管理</h1>
        <Link to="/products/new"><Button type="primary" icon={<PlusOutlined />}>新增商品</Button></Link>
      </div>

      <div style={{ background: '#fff', padding: 16, borderRadius: 8, marginBottom: 16 }}>
        <Space wrap>
          <Input placeholder="搜索商品" style={{ width: 200 }} onChange={e => setFilters(f => ({ ...f, keyword: e.target.value }))} />
          <Select placeholder="分类" allowClear style={{ width: 150 }} onChange={v => setFilters(f => ({ ...f, category: v || '' }))}>
            {categories.map(c => <Option key={c.id} value={c.id}>{c.name}</Option>)}
          </Select>
          <Select placeholder="状态" allowClear style={{ width: 120 }} onChange={v => setFilters(f => ({ ...f, status: v || '' }))}>
            <Option value="active">上架</Option>
            <Option value="inactive">下架</Option>
          </Select>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={products}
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
