import { Row, Col } from 'antd'
import { Link } from 'react-router-dom'
import './Story.css'

const timeline = [
  { year: '2015', event: '猪猪女鞋品牌成立' },
  { year: '2017', event: '开设首家线下旗舰店' },
  { year: '2019', event: '品牌升级，确立轻奢定位' },
  { year: '2021', event: '线上商城正式上线' },
  { year: '2023', event: '全国门店突破100家' },
  { year: '2024', event: '春季新品系列发布' }
]

export default function Story() {
  return (
    <div className="story-page">
      {/* Hero */}
      <div className="story-hero">
        <div className="hero-bg" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200)' }}>
          <div className="container">
            <h1>品牌故事</h1>
            <p>优雅从脚开始，品质铸就经典</p>
          </div>
        </div>
      </div>

      {/* Brand Story */}
      <section className="story-section container">
        <Row gutter={[48, 48]} align="middle">
          <Col xs={24} md={12}>
            <div className="story-image">
              <img src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600" alt="品牌故事" />
            </div>
          </Col>
          <Col xs={24} md={12}>
            <div className="story-text">
              <h2>始于热爱，忠于品质</h2>
              <p>猪猪女鞋的故事源于一位年轻设计师对美的追求。她相信，每一双鞋都不仅仅是穿着的工具，更是女性展现自我、表达态度的方式。</p>
              <p>2015年，带着这份信念，猪猪女鞋品牌正式创立。我们从一个小工作室起步，始终坚持"品质第一"的原则，用心做好每一双鞋。</p>
              <p>今天，猪猪女鞋已成为都市女性信赖的品牌，帮助无数女性在职场、生活中展现自信魅力。</p>
            </div>
          </Col>
        </Row>
      </section>

      {/* Timeline */}
      <section className="timeline-section">
        <div className="container">
          <h2>发展历程</h2>
          <div className="timeline">
            {timeline.map((item, idx) => (
              <div key={idx} className="timeline-item">
                <div className="year">{item.year}</div>
                <div className="dot"></div>
                <div className="event">{item.event}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="philosophy-section container">
        <h2>品牌理念</h2>
        <Row gutter={[32, 32]}>
          {[
            { title: '品质至上', desc: '甄选优质材料，每一双鞋都经过严格质检' },
            { title: '设计创新', desc: '融合国际潮流与东方审美，打造独特风格' },
            { title: '舒适体验', desc: '人体工学设计，让美丽与舒适并存' },
            { title: '服务用心', desc: '专业客服团队，提供贴心售后服务' }
          ].map((item, idx) => (
            <Col xs={12} md={6} key={idx}>
              <div className="philosophy-card">
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            </Col>
          ))}
        </Row>
      </section>

      {/* CTA */}
      <section className="story-cta">
        <div className="container">
          <h2>探索我们的产品</h2>
          <p>发现属于你的那双完美好鞋</p>
          <Link to="/products" className="cta-btn">立即选购</Link>
        </div>
      </section>
    </div>
  )
}
