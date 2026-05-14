import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Card, Descriptions, Table, Tag, Button, Modal, Form, Input, message, Steps } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'

const statusMap = {
  pending: { text: '待付款', color: 'orange' },
  paid: { text: '待发货', color: 'blue' },
  shipped: { text: '已发货', color: 'cyan' },
  completed: { text: '已完成', color: 'green' },
  cancelled: { text: '已取消', color: 'default' }
}

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [expressModalVisible, setExpressModalVisible] = useState(false)
  const [expressForm] = Form.useForm()

  useEffect(() => {
    fetchOrder()
  }, [id])

  const fetchOrder = async () => {
    try {
      const res = await fetch(`/api/orders/${id}`)
      const data = await res.json()
      setOrder(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (status) => {
    try {
      await fetch(`/api/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      message.success('状态更新成功')
      fetchOrder()
    } catch (err) {
      message.error('更新失败')
    }
  }

  const handleExpressSubmit = async () => {
    try {
      const values = await expressForm.validateFields()
      await fetch(`/api/orders/${id}/express`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      })
      await fetch(`/api/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'shipped' })
      })
      message.success('发货成功')
      setExpressModalVisible(false)
      expressForm.resetFields()
      fetchOrder()
    } catch (err) {
      message.error('操作失败')
    }
  }

  if (loading) return <Card loading />

  const currentStep = { pending: 0, paid: 1, shipped: 2, completed: 3 }[order.status] || 0

  return (
    <div>
      <Link to="/orders"><Button icon={<ArrowLeftOutlined />} style={{ marginBottom: 16 }}>返回</Button></Link>

      <Card title={`订单详情 - ${order.order_no}`} style={{ marginBottom: 16 }}>
        <Steps current={currentStep} items={[{ title: '下单' }, { title: '付款' }, { title: '发货' }, { title: '完成' }]} style={{ marginBottom: 24 }} />
        <Descriptions column={2} bordered>
          <Descriptions.Item label="订单状态"><Tag color={statusMap[order.status]?.color}>{statusMap[order.status]?.text}</Tag></Descriptions.Item>
          <Descriptions.Item label="用户">{order.nickname || '游客'}</Descriptions.Item>
          <Descriptions.Item label="收货人">{order.receiver_name}</Descriptions.Item>
          <Descriptions.Item label="联系电话">{order.receiver_phone}</Descriptions.Item>
          <Descriptions.Item label="收货地址" span={2}>{order.receiver_address}</Descriptions.Item>
          {order.express_company && <Descriptions.Item label="物流">{order.express_company} {order.express_no}</Descriptions.Item>}
          {order.remark && <Descriptions.Item label="备注">{order.remark}</Descriptions.Item>}
        </Descriptions>
      </Card>

      <Card title="商品信息" style={{ marginBottom: 16 }}>
        <Table
          columns={[
            { title: '商品', key: 'product', render: (_, r) => <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><img src={r.product_image} style={{ width: 50, height: 50, objectFit: 'cover' }} /><span>{r.product_name}</span></div> },
            { title: '单价', dataIndex: 'price', key: 'price', render: p => `¥${p}` },
            { title: '数量', dataIndex: 'quantity', key: 'quantity' },
            { title: '小计', key: 'subtotal', render: (_, r) => `¥${(r.price * r.quantity).toFixed(2)}` }
          ]}
          dataSource={order.items}
          rowKey="id"
          pagination={false}
        />
        <div style={{ textAlign: 'right', marginTop: 16, fontSize: 16 }}>
          订单总额：<span style={{ color: '#E8A0B4', fontWeight: 600 }}>¥{order.total_amount}</span>
        </div>
      </Card>

      <Card title="订单操作">
        {order.status === 'pending' && <Button type="primary" onClick={() => handleUpdateStatus('paid')}>确认付款</Button>}
        {order.status === 'paid' && <Button type="primary" onClick={() => setExpressModalVisible(true)}>发货</Button>}
        {order.status === 'shipped' && <Button onClick={() => handleUpdateStatus('completed')}>确认收货</Button>}
        {order.status === 'pending' && <Button danger style={{ marginLeft: 8 }} onClick={() => handleUpdateStatus('cancelled')}>取消订单</Button>}
      </Card>

      <Modal title="填写物流信息" open={expressModalVisible} onOk={handleExpressSubmit} onCancel={() => setExpressModalVisible(false)}>
        <Form form={expressForm} layout="vertical">
          <Form.Item name="express_company" label="物流公司" rules={[{ required: true }]}>
            <Input placeholder="如：顺丰速运" />
          </Form.Item>
          <Form.Item name="express_no" label="物流单号" rules={[{ required: true }]}>
            <Input placeholder="请输入物流单号" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
