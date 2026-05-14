import { useState, useEffect } from 'react'
import { Form, Input, InputNumber, Select, Switch, Button, message, Card, Upload } from 'antd'
import { ArrowLeftOutlined, UploadOutlined } from '@ant-design/icons'
import { Link, useNavigate, useParams } from 'react-router-dom'

const { TextArea } = Input
const { Option } = Select

export default function ProductEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [initialImages, setInitialImages] = useState([])

  const isEdit = !!id

  useEffect(() => {
    fetchCategories()
    if (id) fetchProduct()
  }, [id])

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories')
      const data = await res.json()
      setCategories(data)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchProduct = async () => {
    try {
      const res = await fetch(`/api/products/${id}`)
      const data = await res.json()
      form.setFieldsValue({
        ...data,
        images: JSON.parse(data.images || '[]'),
        sizes: JSON.parse(data.sizes || '[]'),
        colors: JSON.parse(data.colors || '[]')
      })
      setInitialImages(JSON.parse(data.images || '[]'))
    } catch (err) {
      console.error(err)
    }
  }

  const onFinish = async (values) => {
    setLoading(true)
    try {
      const method = isEdit ? 'PUT' : 'POST'
      const url = isEdit ? `/api/products/${id}` : '/api/products'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      })

      if (res.ok) {
        message.success(isEdit ? '更新成功' : '创建成功')
        navigate('/products')
      } else {
        throw new Error()
      }
    } catch (err) {
      message.error('操作失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Link to="/products"><Button icon={<ArrowLeftOutlined />}>返回</Button></Link>
      </div>

      <Card title={isEdit ? '编辑商品' : '新增商品'}>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="name" label="商品名称" rules={[{ required: true }]}>
            <Input placeholder="请输入商品名称" />
          </Form.Item>

          <Form.Item name="category_id" label="分类" rules={[{ required: true }]}>
            <Select placeholder="请选择分类">
              {categories.map(c => <Option key={c.id} value={c.id}>{c.name}</Option>)}
            </Select>
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <Form.Item name="price" label="价格" rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="original_price" label="原价">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="stock" label="库存" rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </div>

          <Form.Item name="images" label="图片URLs" help="多个URL用逗号分隔">
            <Input.TextArea rows={2} placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg" />
          </Form.Item>

          <Form.Item name="sizes" label="尺码" help="多个尺码用逗号分隔">
            <Input placeholder="35,36,37,38,39,40" />
          </Form.Item>

          <Form.Item name="colors" label="颜色" help="多个颜色用逗号分隔">
            <Input placeholder="黑色,米色,红色" />
          </Form.Item>

          <Form.Item name="description" label="商品描述">
            <TextArea rows={4} placeholder="请输入商品描述" />
          </Form.Item>

          <Form.Item name="materials" label="材质">
            <Input placeholder="鞋面：羊皮 内里：猪皮 鞋底：橡胶" />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16 }}>
            <Form.Item name="is_new" label="新品" valuePropName="checked" initialValue={false}>
              <Switch />
            </Form.Item>
            <Form.Item name="is_featured" label="推荐" valuePropName="checked" initialValue={false}>
              <Switch />
            </Form.Item>
            <Form.Item name="status" label="状态" initialValue="active">
              <Select>
                <Option value="active">上架</Option>
                <Option value="inactive">下架</Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              {isEdit ? '更新' : '创建'}
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}
