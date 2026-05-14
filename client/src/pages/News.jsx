import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Row, Col, Tabs } from 'antd'
import './News.css'

const categoryMap = {
  news: '品牌资讯',
  promotion: '促销活动',
  fashion: '时尚指南'
}

export default function News() {
  const { id } = useParams()
  const [news, setNews] = useState([])
  const [currentNews, setCurrentNews] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    fetchNews()
  }, [activeTab])

  useEffect(() => {
    if (id) {
      fetch(`/api/news/${id}`)
        .then(res => res.json())
        .then(data => setCurrentNews(data))
    }
  }, [id])

  const fetchNews = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (activeTab !== 'all') params.set('category', activeTab)
      const res = await fetch(`/api/news?${params}`)
      const data = await res.json()
      setNews(data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (id && currentNews) {
    return (
      <div className="news-detail container">
        <div className="news-header">
          <span className="category">{categoryMap[currentNews.category] || '品牌资讯'}</span>
          <h1>{currentNews.title}</h1>
          <p className="date">{new Date(currentNews.created_at).toLocaleDateString()}</p>
        </div>
        {currentNews.cover_image && (
          <div className="cover-image">
            <img src={currentNews.cover_image} alt={currentNews.title} />
          </div>
        )}
        <div className="news-content" dangerouslySetInnerHTML={{ __html: currentNews.content }} />
        <div className="back-link">
          <Link to="/news">返回列表</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="news-page container">
      <div className="page-header">
        <h1>资讯动态</h1>
        <p>品牌资讯、促销活动、时尚指南</p>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          { key: 'all', label: '全部' },
          { key: 'news', label: '品牌资讯' },
          { key: 'promotion', label: '促销活动' },
          { key: 'fashion', label: '时尚指南' }
        ]}
      />

      <Row gutter={[24, 24]}>
        {news.map(item => (
          <Col xs={24} md={8} key={item.id}>
            <Link to={`/news/${item.id}`} className="news-card">
              <div className="news-image">
                <img src={item.cover_image || 'https://via.placeholder.com/400x200'} alt={item.title} />
              </div>
              <div className="news-content">
                <span className="category-tag">{categoryMap[item.category]}</span>
                <h3>{item.title}</h3>
                <p className="date">{new Date(item.created_at).toLocaleDateString()}</p>
              </div>
            </Link>
          </Col>
        ))}
      </Row>

      {news.length === 0 && !loading && (
        <div className="empty">暂无资讯</div>
      )}
    </div>
  )
}
