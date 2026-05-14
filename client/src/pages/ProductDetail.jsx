import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Row, Col, message } from 'antd'
import { ShoppingOutlined, HeartOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useCart } from '../contexts/CartContext'
import './ProductDetail.css'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedSize, setSelectedSize] = useState('')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    fetchProduct()
  }, [id])

  const fetchProduct = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/products/${id}`)
      const data = await res.json()
      setProduct(data)
      if (data.colors?.length) setSelectedColor(data.colors[0])
      if (data.sizes?.length) setSelectedSize(data.sizes[0])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = () => {
    if (!selectedColor || !selectedSize) {
      message.warning('请选择颜色和尺码')
      return
    }
    addToCart(product, quantity, { color: selectedColor, size: selectedSize })
    message.success('已加入购物车')
  }

  const handleBuyNow = () => {
    if (!selectedColor || !selectedSize) {
      message.warning('请选择颜色和尺码')
      return
    }
    addToCart(product, quantity, { color: selectedColor, size: selectedSize })
    navigate('/cart')
  }

  if (loading) {
    return <div className="product-detail container"><div className="loading">加载中...</div></div>
  }

  if (!product) {
    return <div className="product-detail container"><div className="loading">商品不存在</div></div>
  }

  const discount = product.original_price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : 0

  return (
    <div className="product-detail container">
      <Row gutter={[48, 48]}>
        <Col xs={24} md={12}>
          <div className="image-gallery">
            <div className="main-image">
              <img src={product.images?.[selectedImage] || 'https://via.placeholder.com/600'} alt={product.name} />
            </div>
            {product.images?.length > 1 && (
              <div className="thumbnails">
                {product.images.map((img, idx) => (
                  <div
                    key={idx}
                    className={`thumbnail ${idx === selectedImage ? 'active' : ''}`}
                    onClick={() => setSelectedImage(idx)}
                  >
                    <img src={img} alt="" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </Col>

        <Col xs={24} md={12}>
          <div className="product-info">
            <h1>{product.name}</h1>
            <p className="subtitle">{product.category_name}</p>

            <div className="price-section">
              <span className="price">¥{product.price}</span>
              {product.original_price > product.price && (
                <>
                  <span className="original">¥{product.original_price}</span>
                  <span className="discount">{discount}折</span>
                </>
              )}
            </div>

            <div className="stock-info">
              <span>库存: {product.stock} 件</span>
              <span className="sales">销量: {product.sales} 件</span>
              {product.is_new && <span style={{ color: 'var(--primary)' }}>新品</span>}
            </div>

            {product.colors?.length > 0 && (
              <div className="selection-group">
                <label>颜色</label>
                <div className="options">
                  {product.colors.map(color => (
                    <button
                      key={color}
                      className={`option ${selectedColor === color ? 'active' : ''}`}
                      onClick={() => setSelectedColor(color)}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.sizes?.length > 0 && (
              <div className="selection-group">
                <label>尺码</label>
                <div className="options">
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      className={`option ${selectedSize === size ? 'active' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="selection-group">
              <label>数量</label>
              <div className="quantity-control">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                <input
                  type="number"
                  value={quantity}
                  onChange={e => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  min="1"
                  max={product.stock}
                />
                <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button>
              </div>
            </div>

            <div className="actions">
              <button className="btn-add-cart" onClick={handleAddToCart}>
                <ShoppingOutlined /> 加入购物车
              </button>
              <button className="btn-favorite" onClick={() => message.info('收藏功能开发中')}>
                <HeartOutlined /> 收藏
              </button>
            </div>

            <div className="description">
              <h3>商品详情</h3>
              {product.description && <p>{product.description}</p>}

              {product.materials && (
                <>
                  <h4>材质</h4>
                  <p>{product.materials}</p>
                </>
              )}

              <h4>保养说明</h4>
              <p>1. 避免长时间暴露在阳光下<br/>2. 储存时保持干燥通风<br/>3. 定期清洁，使用专业鞋油护理</p>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  )
}
