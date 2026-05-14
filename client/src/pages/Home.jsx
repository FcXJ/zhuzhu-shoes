import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Carousel, Row, Col } from 'antd'
import { RightOutlined, ShoppingOutlined } from '@ant-design/icons'
import './Home.css'

const categoryIcons = {
  '高跟鞋': '👠',
  '凉鞋': '👡',
  '靴子': '👢',
  '运动鞋': '👟',
  '平底鞋': '🥿',
  '包包': '👜'
}

export default function Home() {
  const [banners, setBanners] = useState([])
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [newProducts, setNewProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [news, setNews] = useState([])

  useEffect(() => {
    fetch('/api/banners')
      .then(res => res.json())
      .then(data => setBanners(data))
      .catch(console.error)

    fetch('/api/products?is_featured=1&limit=4')
      .then(res => res.json())
      .then(data => setFeaturedProducts(data.data || []))
      .catch(console.error)

    fetch('/api/products?is_new=1&limit=4')
      .then(res => res.json())
      .then(data => setNewProducts(data.data || []))
      .catch(console.error)

    fetch('/api/categories')
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(console.error)

    fetch('/api/news?limit=3')
      .then(res => res.json())
      .then(data => setNews(data.data || []))
      .catch(console.error)
  }, [])

  return (
    <div className="home">
      {/* Hero Carousel */}
      <section className="hero">
        <Carousel autoplay dotPosition="bottom">
          {banners.map(banner => (
            <div key={banner.id} className="hero-slide">
              <div className="hero-bg" style={{ backgroundImage: `url(${banner.image})` }}>
                <div className="hero-content container">
                  <h1>{banner.title}</h1>
                  <p>探索精致生活，从一双好鞋开始</p>
                  <Link to={banner.link || '/products'} className="hero-btn">
                    立即选购 <RightOutlined />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </Carousel>
      </section>

      {/* Brand Philosophy */}
      <section className="philosophy container">
        <Row gutter={[48, 48]} align="middle">
          <Col xs={24} md={12}>
            <div className="philosophy-image">
              <img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600" alt="品牌理念" />
            </div>
          </Col>
          <Col xs={24} md={12}>
            <div className="philosophy-text">
              <h2>品牌理念</h2>
              <p className="subtitle">让每一位女性都能找到属于自己的优雅</p>
              <p>猪猪女鞋创立于2015年，致力于为都市女性提供高品质、高颜值的时尚女鞋。我们相信，一双好鞋不仅能带您走过万水千山，更能让您在每一步中都展现自信与魅力。</p>
              <p>我们甄选优质材料，坚持手工工艺，将时尚与舒适完美融合，为您带来前所未有的穿着体验。</p>
              <Link to="/story" className="text-link">了解更多品牌故事 <RightOutlined /></Link>
            </div>
          </Col>
        </Row>
      </section>

      {/* Categories */}
      <section className="categories container">
        <div className="section-header">
          <h2>产品分类</h2>
          <p>精挑细选，为您呈现</p>
        </div>
        <Row gutter={[16, 16]}>
          {categories.map(cat => (
            <Col xs={12} sm={8} md={4} key={cat.id}>
              <Link to={`/products?category=${cat.id}`} className="category-card">
                <div className="category-icon">{categoryIcons[cat.name] || '👠'}</div>
                <span>{cat.name}</span>
              </Link>
            </Col>
          ))}
        </Row>
      </section>

      {/* Featured Products */}
      <section className="featured-products container">
        <div className="section-header">
          <h2>精品推荐</h2>
          <Link to="/products" className="more-link">查看更多 <RightOutlined /></Link>
        </div>
        <Row gutter={[24, 24]}>
          {featuredProducts.map(product => (
            <Col xs={12} sm={12} md={6} key={product.id}>
              <Link to={`/products/${product.id}`} className="product-card">
                <div className="product-image">
                  <img src={product.images?.[0] || 'https://via.placeholder.com/300'} alt={product.name} />
                  {product.is_new && <span className="tag new">新品</span>}
                </div>
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <div className="product-price">
                    <span className="price">¥{product.price}</span>
                    {product.original_price > product.price && (
                      <span className="original">¥{product.original_price}</span>
                    )}
                  </div>
                </div>
              </Link>
            </Col>
          ))}
        </Row>
      </section>

      {/* Banner CTA */}
      <section className="cta-banner">
        <div className="cta-bg" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1561404713-57e6e8f12759?w=1200)' }}>
          <div className="container">
            <h2>新品上市</h2>
            <p>2024春季系列，诠释都市花园的浪漫与优雅</p>
            <Link to="/products?is_new=1" className="cta-btn">
              <ShoppingOutlined /> 探索新品
            </Link>
          </div>
        </div>
      </section>

      {/* New Products */}
      <section className="new-products container">
        <div className="section-header">
          <h2>新品上市</h2>
          <Link to="/products?is_new=1" className="more-link">查看更多 <RightOutlined /></Link>
        </div>
        <Row gutter={[24, 24]}>
          {newProducts.map(product => (
            <Col xs={12} sm={12} md={6} key={product.id}>
              <Link to={`/products/${product.id}`} className="product-card">
                <div className="product-image">
                  <img src={product.images?.[0] || 'https://via.placeholder.com/300'} alt={product.name} />
                  {product.is_new && <span className="tag new">新品</span>}
                </div>
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <div className="product-price">
                    <span className="price">¥{product.price}</span>
                    {product.original_price > product.price && (
                      <span className="original">¥{product.original_price}</span>
                    )}
                  </div>
                </div>
              </Link>
            </Col>
          ))}
        </Row>
      </section>

      {/* News */}
      <section className="news-section container">
        <div className="section-header">
          <h2>资讯动态</h2>
          <Link to="/news" className="more-link">查看更多 <RightOutlined /></Link>
        </div>
        <Row gutter={[24, 24]}>
          {news.map(item => (
            <Col xs={24} md={8} key={item.id}>
              <Link to={`/news/${item.id}`} className="news-card">
                <div className="news-image">
                  <img src={item.cover_image || 'https://via.placeholder.com/400x200'} alt={item.title} />
                </div>
                <div className="news-content">
                  <span className="news-category">{item.category === 'promotion' ? '促销活动' : item.category === 'fashion' ? '时尚指南' : '品牌资讯'}</span>
                  <h3>{item.title}</h3>
                  <p className="news-date">{new Date(item.created_at).toLocaleDateString()}</p>
                </div>
              </Link>
            </Col>
          ))}
        </Row>
      </section>
    </div>
  )
}
