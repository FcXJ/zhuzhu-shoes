import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Row, Col, Select, Input, Slider, Pagination } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import './Products.css'

const { Option } = Select

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 0 })

  const categoryId = searchParams.get('category') || ''
  const keyword = searchParams.get('keyword') || ''
  const sort = searchParams.get('sort') || 'created_at'
  const order = searchParams.get('order') || 'desc'
  const page = parseInt(searchParams.get('page') || '1')

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [categoryId, keyword, sort, order, page])

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories')
      const data = await res.json()
      setCategories(data)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page,
        limit: 12,
        sort,
        order
      })
      if (categoryId) params.set('category_id', categoryId)
      if (keyword) params.set('keyword', keyword)

      const res = await fetch(`/api/products?${params}`)
      const data = await res.json()
      setProducts(data.data || [])
      setPagination(data.pagination || {})
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const updateParams = (newParams) => {
    const params = {}
    if (categoryId) params.category = categoryId
    if (keyword) params.keyword = keyword
    if (sort !== 'created_at') params.sort = sort
    if (order !== 'desc') params.order = order
    if (page !== 1) params.page = page
    setSearchParams({ ...params, ...newParams })
  }

  const handlePageChange = (newPage) => {
    updateParams({ page: newPage })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="products-page container">
      <div className="page-header">
        <h1>全部商品</h1>
        <p>精挑细选，品质保证</p>
      </div>

      {/* Filters */}
      <div className="filters">
        <div className="filter-left">
          <Select
            value={categoryId || undefined}
            onChange={val => updateParams({ category: val || undefined, page: 1 })}
            placeholder="选择分类"
            allowClear
            style={{ width: 160 }}
          >
            {categories.map(cat => (
              <Option key={cat.id} value={cat.id}>{cat.name}</Option>
            ))}
          </Select>

          <div className="search-box">
            <Input
              placeholder="搜索商品..."
              prefix={<SearchOutlined />}
              value={keyword}
              onChange={e => updateParams({ keyword: e.target.value, page: 1 })}
              style={{ width: 200 }}
            />
          </div>
        </div>

        <div className="filter-right">
          <span className="total">{pagination.total} 件商品</span>
          <Select
            value={`${sort}-${order}`}
            onChange={val => {
              const [s, o] = val.split('-')
              updateParams({ sort: s, order: o, page: 1 })
            }}
            style={{ width: 140 }}
          >
            <Option value="created_at-desc">最新上架</Option>
            <Option value="sales-desc">销量优先</Option>
            <Option value="price-asc">价格从低到高</Option>
            <Option value="price-desc">价格从高到低</Option>
          </Select>
        </div>
      </div>

      {/* Product Grid */}
      <div className="products-grid">
        <Row gutter={[24, 24]}>
          {products.map(product => (
            <Col xs={12} sm={12} md={8} lg={6} key={product.id}>
              <Link to={`/products/${product.id}`} className="product-card">
                <div className="product-image">
                  <img
                    src={product.images?.[0] || 'https://via.placeholder.com/300'}
                    alt={product.name}
                  />
                  {product.is_new && <span className="tag new">新品</span>}
                  {product.is_featured && <span className="tag featured">推荐</span>}
                </div>
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p className="category">{product.category_name}</p>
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

        {products.length === 0 && !loading && (
          <div className="empty-state">
            <p>暂无商品</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="pagination">
          <Pagination
            current={page}
            total={pagination.total}
            pageSize={pagination.limit}
            onChange={handlePageChange}
            showSizeChanger={false}
          />
        </div>
      )}
    </div>
  )
}
