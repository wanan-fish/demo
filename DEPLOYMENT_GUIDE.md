# 微信图书管理小程序 - 部署指南

## 📋 目录
1. [环境要求](#环境要求)
2. [后端部署](#后端部署)
3. [管理后台部署](#管理后台部署)
4. [小程序部署](#小程序部署)
5. [数据库配置](#数据库配置)
6. [常见问题](#常见问题)

## 环境要求

### 基础环境
- Node.js >= 14.0.0
- npm >= 6.0.0 或 yarn >= 1.22.0
- HBuilderX（用于小程序开发和uniCloud配置）
- 微信开发者工具

### 账号准备
- 微信小程序账号（需要AppID）
- uniCloud账号（用于云数据库）
- 服务器（用于部署后端和管理后台）

## 后端部署

### 1. 安装依赖

```bash
cd backend
npm install
```

### 2. 环境配置

创建 `.env` 文件：

```env
# 服务器配置
PORT=3000
NODE_ENV=production

# JWT配置
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d

# 数据库配置（uniCloud）
UNICLOUD_SPACE_ID=your-space-id
UNICLOUD_CLIENT_SECRET=your-client-secret

# 微信小程序配置
WECHAT_APP_ID=your-wechat-appid
WECHAT_APP_SECRET=your-wechat-secret

# 管理员账号
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-admin-password
```

### 3. 数据库初始化

```bash
# 运行数据库初始化脚本
npm run db:init
```

### 4. 启动服务

```bash
# 开发环境
npm run dev

# 生产环境
npm start

# 使用PM2（推荐）
pm2 start index.js --name library-backend
```

### 5. 验证部署

访问 `http://your-server:3000/api/health` 检查服务状态

## 管理后台部署

### 1. 安装依赖

```bash
cd admin-web
npm install
```

### 2. 环境配置

创建 `.env.production` 文件：

```env
# API地址
VITE_API_BASE_URL=https://your-api-domain.com/api

# 应用配置
VITE_APP_TITLE=图书管理系统
```

### 3. 构建项目

```bash
npm run build
```

### 4. 部署到服务器

#### 方式1：使用Nginx

```nginx
server {
    listen 80;
    server_name your-admin-domain.com;

    root /var/www/library-admin/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### 方式2：使用静态托管服务

将 `dist` 目录上传到：
- 阿里云OSS
- 腾讯云COS
- Vercel
- Netlify

### 5. 验证部署

访问管理后台地址，使用管理员账号登录

## 小程序部署

### 1. 配置HBuilderX

1. 打开HBuilderX
2. 导入 `miniprogram` 项目
3. 配置uniCloud云空间

### 2. 配置manifest.json

```json
{
  "appid": "your-wechat-appid",
  "name": "图书管理",
  "description": "智能图书借阅管理系统",
  "versionName": "1.0.0",
  "versionCode": "100"
}
```

### 3. 配置API地址

修改 `miniprogram/utils/request.js`：

```javascript
const BASE_URL = 'https://your-api-domain.com/api'
```

### 4. 构建和上传

1. 在HBuilderX中选择"发行" -> "小程序-微信"
2. 填写版本号和项目备注
3. 点击"发行"
4. 使用微信开发者工具上传代码
5. 在微信公众平台提交审核

### 5. 发布流程

1. 登录微信公众平台
2. 进入"版本管理"
3. 提交审核
4. 审核通过后发布

## 数据库配置

### uniCloud配置

1. 登录 [uniCloud控制台](https://unicloud.dcloud.net.cn/)
2. 创建云空间
3. 创建数据表：

#### users表
```json
{
  "username": "string",
  "password": "string",
  "nickname": "string",
  "openid": "string",
  "phone": "string",
  "avatar": "string",
  "role": "string",
  "status": "string",
  "borrowLimit": "number",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

#### books表
```json
{
  "title": "string",
  "author": "string",
  "isbn": "string",
  "publisher": "string",
  "publishDate": "string",
  "category": "string",
  "tags": "array",
  "description": "string",
  "coverUrl": "string",
  "ebookUrl": "string",
  "totalCopies": "number",
  "availableCopies": "number",
  "status": "string",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

#### borrows表
```json
{
  "userId": "string",
  "bookId": "string",
  "status": "string",
  "borrowDate": "timestamp",
  "dueDate": "timestamp",
  "returnDate": "timestamp",
  "approvedBy": "string",
  "approvedAt": "timestamp",
  "rejectReason": "string",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

#### reading_progress表
```json
{
  "userId": "string",
  "bookId": "string",
  "currentPage": "number",
  "totalPages": "number",
  "progress": "number",
  "lastReadAt": "timestamp",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

### 索引配置

为提高查询性能，建议创建以下索引：

```javascript
// users表
db.collection('users').createIndex({ openid: 1 }, { unique: true })
db.collection('users').createIndex({ username: 1 }, { unique: true })

// books表
db.collection('books').createIndex({ isbn: 1 })
db.collection('books').createIndex({ category: 1 })
db.collection('books').createIndex({ status: 1 })

// borrows表
db.collection('borrows').createIndex({ userId: 1 })
db.collection('borrows').createIndex({ bookId: 1 })
db.collection('borrows').createIndex({ status: 1 })
db.collection('borrows').createIndex({ borrowDate: -1 })

// reading_progress表
db.collection('reading_progress').createIndex({ userId: 1, bookId: 1 }, { unique: true })
```

## 常见问题

### 1. 后端启动失败

**问题**: 端口被占用
```bash
Error: listen EADDRINUSE: address already in use :::3000
```

**解决方案**:
```bash
# 查找占用端口的进程
lsof -i :3000
# 或
netstat -ano | findstr :3000

# 杀死进程
kill -9 <PID>
```

### 2. 数据库连接失败

**问题**: 无法连接到uniCloud

**解决方案**:
1. 检查 `.env` 文件中的配置是否正确
2. 确认云空间ID和密钥是否有效
3. 检查网络连接
4. 查看uniCloud控制台是否有异常

### 3. 小程序无法登录

**问题**: 微信登录失败

**解决方案**:
1. 检查AppID和AppSecret是否正确
2. 确认服务器域名已在微信公众平台配置
3. 检查request合法域名配置
4. 查看后端日志确认错误信息

### 4. 管理后台无法访问API

**问题**: 跨域错误

**解决方案**:
1. 检查后端CORS配置
2. 确认API地址配置正确
3. 使用Nginx反向代理解决跨域

### 5. 图片上传失败

**问题**: 文件上传超时或失败

**解决方案**:
1. 检查服务器上传限制
2. 配置Nginx上传大小限制
3. 使用云存储服务（OSS/COS）

## 性能优化建议

### 1. 后端优化
- 使用Redis缓存热点数据
- 启用数据库查询缓存
- 使用CDN加速静态资源
- 启用Gzip压缩

### 2. 前端优化
- 启用路由懒加载
- 图片懒加载
- 使用Webpack代码分割
- 启用浏览器缓存

### 3. 数据库优化
- 合理使用索引
- 定期清理过期数据
- 使用分页查询
- 避免N+1查询

## 监控和日志

### 1. 日志配置

使用Winston或Pino记录日志：

```javascript
const winston = require('winston')

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
})
```

### 2. 监控工具

推荐使用：
- PM2监控进程
- Sentry错误追踪
- 阿里云/腾讯云监控
- Grafana + Prometheus

## 备份策略

### 1. 数据库备份

```bash
# 每天自动备份
0 2 * * * /path/to/backup-script.sh
```

### 2. 代码备份

使用Git进行版本控制，定期推送到远程仓库

### 3. 配置文件备份

定期备份 `.env` 和其他配置文件

## 安全建议

1. 使用HTTPS加密传输
2. 定期更新依赖包
3. 使用强密码策略
4. 启用防火墙
5. 定期安全审计
6. 限制API访问频率
7. 使用JWT token过期机制
8. 敏感信息加密存储

## 联系支持

如有问题，请联系：
- 技术支持邮箱: support@example.com
- 项目文档: https://docs.example.com
- GitHub Issues: https://github.com/your-repo/issues

---

**最后更新**: 2024年12月31日  
**文档版本**: v1.0
