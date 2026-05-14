import { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Input, Switch, Card, message } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'

export default function Banners() {
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => {
    fetchBanners()
  }, [])

  const fetchBanners = async () => {
    try {
      const res = await fetch('/api/banners/all')
      const data = await res.json()
      setBanners(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const method = editingId ? 'PUT' : 'POST'
      const url = editingId ? `/api/banners/${editingId}` : '/api/banners'

      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      })

      message.success(editingId ? '更新成功' : '创建成功')
      setModalVisible(false)
      form.resetFields()
      setEditingId(null)
      fetchBanners()
    } catch (err) {
      message.error('操作失败')
    }
  }

  const handleEdit = (record) => {
    setEditingId(record.id)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = async (id) => {
    Modal.confirm({ title: '确认删除', onOk: async () => {
      try {
        await fetch(`/api/banners/${id}`, { method: 'DELETE' })
        message.success('删除成功')
        fetchBanners()
      } catch (err) {
        message.error('删除失败')
      }
    }})
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    {
      title: '图片',
      key: 'image',
      render: (_, r) => <img src={r.image} style={{ width: 120, height: 60, objectFit: 'cover' }} />
    },
    { title: '标题', dataIndex: 'title', key: 'title' },
    { title: '链接', dataIndex: 'link', key: 'link' },
    { title: '排序', dataIndex: 'sort_order', key: 'sort_order' },
    { title: '状态', dataIndex: 'status', key: 'status', render: s => s === 'active' ? '显示' : '隐藏' },
    {
      title: '操作',
      key: 'action',
      render: (_, r) => (
        <>
          <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(r)} />
          <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(r.id)} />
        </>
      )
    }
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>轮播管理</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingId(null); form.resetFields(); setModalVisible(true) }}>
          新增轮播
        </Button>
      </div>

      <Table columns={columns} dataSource={banners} rowKey="id" loading={loading} />

      <Modal
        title={editingId ? '编辑轮播' : '新增轮播'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => { setModalVisible(false); form.resetFields() }}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="image" label="图片URL" rules={[{ required: true }]}>
            <Input placeholder="https://example.com/banner.jpg" />
          </Form.Item>
          <Form.Item name="title" label="标题">
            <Input placeholder="轮播图标题" />
          </Form.Item>
          <Form.Item name="link" label="链接">
            <Input placeholder="/products 或 https://..." />
          </Form.Item>
          <Form.Item name="sort_order" label="排序" initialValue={0}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="status" label="状态" initialValue="active" valuePropName="checked">
            <Switch checkedChildren="显示" unCheckedChildren="隐藏" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
