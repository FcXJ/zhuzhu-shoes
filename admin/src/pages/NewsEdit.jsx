import { useState, useEffect } from 'react'
import { Form, Input, Select, Button, Card, message } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { Link, useNavigate, useParams } from 'react-router-dom'

const { TextArea } = Input
const { Option } = Select

export default function NewsEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const isEdit = !!id

  useEffect(() => {
    if (id) fetchNews()
  }, [id])

  const fetchNews = async () => {
    try {
      const res = await fetch(`/api/news/${id}`)
      const data = await res.json()
      form.setFieldsValue(data)
    } catch (err) {
      console.error(err)
    }
  }

  const onFinish = async (values) => {
    setLoading(true)
    try {
      const method = isEdit ? 'PUT' : 'POST'
      const url = isEdit ? `/api/news/${id}` : '/api/news'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      })

      if (res.ok) {
        message.success(isEdit ? '更新成功' : '创建成功')
        navigate('/news')
      }
    } catch (err) {
      message.error('操作失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Link to="/news"><Button icon={<ArrowLeftOutlined />} style={{ marginBottom: 16 }}>返回</Button></Link>

      <Card title={isEdit ? '编辑资讯' : '新增资讯'}>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="title" label="标题" rules={[{ required: true }]}>
            <Input placeholder="请输入标题" />
          </Form.Item>

          <Form.Item name="category" label="分类" rules={[{ required: true }]} initialValue="news">
            <Select>
              <Option value="news">品牌资讯</Option>
              <Option value="promotion">促销活动</Option>
              <Option value="fashion">时尚指南</Option>
            </Select>
          </Form.Item>

          <Form.Item name="cover_image" label="封面图片URL">
            <Input placeholder="https://example.com/image.jpg" />
          </Form.Item>

          <Form.Item name="content" label="内容" rules={[{ required: true }]}>
            <TextArea rows={10} placeholder="请输入内容" />
          </Form.Item>

          <Form.Item name="status" label="状态" initialValue="published">
            <Select>
              <Option value="published">发布</Option>
              <Option value="draft">草稿</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>{isEdit ? '更新' : '创建'}</Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}
