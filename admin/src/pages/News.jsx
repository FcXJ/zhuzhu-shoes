import { useState, useEffect } from 'react'
import { Table, Button, Tag, Modal, message } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { Link } from 'react-router-dom'

const categoryMap = { news: { text: '品牌资讯', color: 'blue' }, promotion: { text: '促销活动', color: 'red' }, fashion: { text: '时尚指南', color: 'green' } }

export default function News() {
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNews()
  }, [])

  const fetchNews = async () => {
    try {
      const res = await fetch('/api/news')
      const data = await res.json()
      setNews(data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    Modal.confirm({ title: '确认删除', onOk: async () => {
      try {
        await fetch(`/api/news/${id}`, { method: 'DELETE' })
        message.success('删除成功')
        fetchNews()
      } catch (err) {
        message.error('删除失败')
      }
    }})
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    {
      title: '封面',
      key: 'cover',
      render: (_, r) => r.cover_image ? <img src={r.cover_image} style={{ width: 60, height: 40, objectFit: 'cover' }} /> : null
    },
    { title: '标题', dataIndex: 'title', key: 'title' },
    { title: '分类', dataIndex: 'category', key: 'category', render: c => <Tag color={categoryMap[c]?.color}>{categoryMap[c]?.text}</Tag> },
    { title: '时间', dataIndex: 'created_at', key: 'created_at', render: d => new Date(d).toLocaleDateString() },
    {
      title: '操作',
      key: 'action',
      render: (_, r) => (
        <>
          <Link to={`/news/${r.id}`}><EditOutlined /></Link>
          <DeleteOutlined style={{ color: '#ff4d4f', cursor: 'pointer', marginLeft: 8 }} onClick={() => handleDelete(r.id)} />
        </>
      )
    }
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>资讯管理</h1>
        <Link to="/news/new"><Button type="primary" icon={<PlusOutlined />}>新增资讯</Button></Link>
      </div>
      <Table columns={columns} dataSource={news} rowKey="id" loading={loading} />
    </div>
  )
}
