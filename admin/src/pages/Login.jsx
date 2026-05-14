import { useState } from 'react'
import { Form, Input, Button, message } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const onFinish = async (values) => {
    setLoading(true)
    try {
      // Demo admin login - in production, this would call the API
      if (values.phone === '13800138000' && values.password === 'admin123') {
        localStorage.setItem('adminToken', 'demo-token')
        message.success('登录成功')
        navigate('/')
      } else {
        message.error('账号或密码错误')
      }
    } catch (err) {
      message.error('登录失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5' }}>
      <div style={{ width: 400, background: '#fff', padding: 40, borderRadius: 8, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <h1 style={{ textAlign: 'center', marginBottom: 8 }}>猪猪女鞋</h1>
        <p style={{ textAlign: 'center', color: '#999', marginBottom: 32 }}>管理后台</p>

        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item name="phone" label="手机号" rules={[{ required: true, message: '请输入手机号' }]}>
            <Input prefix={<UserOutlined />} placeholder="请输入手机号" size="large" />
          </Form.Item>

          <Form.Item name="password" label="密码" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" size="large" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block size="large">
              登录
            </Button>
          </Form.Item>
        </Form>

        <p style={{ textAlign: 'center', color: '#999', fontSize: 12 }}>测试账号: 13800138000 / admin123</p>
      </div>
    </div>
  )
}
