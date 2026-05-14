# 猪猪女鞋 - 企业官网

轻奢高端女鞋品牌官网，包含前台展示和后台管理系统。

## 技术栈

- **前端**: React 18 + Vite + Ant Design 5
- **后端**: Node.js + Express + SQL.js
- **数据库**: SQLite

## 功能模块

### 前台官网
- 首页轮播图
- 产品展示与筛选
- 品牌故事
- 新闻资讯
- 购物车
- 用户中心

### 后台管理
- 仪表盘统计
- 商品/分类管理
- 订单管理
- 用户管理
- 轮播图管理
- 资讯管理

## 快速启动

```bash
# 安装依赖
cd server && npm install
cd ../client && npm install
cd ../admin && npm install

# 启动后端
cd server && npm start

# 启动前台（另一个终端）
cd client && npm run dev

# 启动后台（另一个终端）
cd admin && npm run dev
```

## 访问地址

- 前台官网: http://localhost:5173
- 后台管理: http://localhost:5174
- 后端API: http://localhost:3001

## 测试账号

- 用户端: 13800138000 / admin123
- 管理端: 13800138000 / admin123

## 项目结构

```
zhuzhu-shoes/
├── server/          # 后端服务
├── client/          # 前台官网
├── admin/           # 后台管理
└── database/        # 数据库文件
```
