import { useState } from 'react'
import { Form, Input, Button, message } from 'antd'
import { EnvironmentOutlined, PhoneOutlined, MailOutlined, ClockCircleOutlined } from '@ant-design/icons'
import './Contact.css'

const { TextArea } = Input

export default function Contact() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const onFinish = async (values) => {
    setLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    message.success('提交成功！我们会尽快与您联系')
    form.resetFields()
    setLoading(false)
  }

  return (
    <div className="contact-page container">
      <div className="page-header">
        <h1>联系我们</h1>
        <p>有任何问题或建议？欢迎随时联系</p>
      </div>

      <div className="contact-content">
        <div className="contact-info">
          <h2>联系方式</h2>

          <div className="info-item">
            <EnvironmentOutlined className="icon" />
            <div>
              <h3>地址</h3>
              <p>上海市静安区南京西路1266号恒隆广场L3-301</p>
            </div>
          </div>

          <div className="info-item">
            <PhoneOutlined className="icon" />
            <div>
              <h3>电话</h3>
              <p>400-888-8888</p>
            </div>
          </div>

          <div className="info-item">
            <MailOutlined className="icon" />
            <div>
              <h3>邮箱</h3>
              <p>service@zhuzhushoes.com</p>
            </div>
          </div>

          <div className="info-item">
            <ClockCircleOutlined className="icon" />
            <div>
              <h3>营业时间</h3>
              <p>周一至周日 10:00 - 22:00</p>
            </div>
          </div>

          <div className="map-placeholder">
            <div className="map-inner">
              <p>地图加载中...</p>
            </div>
          </div>
        </div>

        <div className="contact-form">
          <h2>在线留言</h2>
          <Form form={form} layout="vertical" onFinish={onFinish}>
            <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
              <Input placeholder="请输入您的姓名" />
            </Form.Item>

            <Form.Item name="phone" label="手机号" rules={[{ required: true, message: '请输入手机号' }]}>
              <Input placeholder="请输入您的手机号" />
            </Form.Item>

            <Form.Item name="email" label="邮箱">
              <Input placeholder="请输入您的邮箱（选填）" />
            </Form.Item>

            <Form.Item name="subject" label="主题">
              <Input placeholder="请输入留言主题" />
            </Form.Item>

            <Form.Item name="content" label="内容" rules={[{ required: true, message: '请输入留言内容' }]}>
              <TextArea rows={5} placeholder="请输入您的留言内容..." />
            </Form.Item>

            <Button type="primary" htmlType="submit" loading={loading} block size="large">
              提交留言
            </Button>
          </Form>
        </div>
      </div>
    </div>
  )
}
