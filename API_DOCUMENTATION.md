# API 文档

## 基础信息

**Base URL**: `http://your-domain.com/api`

**认证方式**: JWT Bearer Token

**请求头**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**响应格式**:
```json
{
  "success": true,
  "code": 200,
  "message": "操作成功",
  "data": {},
  "timestamp": "2024-12-31T00:00:00.000Z"
}
```

## 认证接口

### 1. 微信小程序登录

**接口**: `POST /auth/wechat-login`

**请求参数**:
```json
{
  "code": "微信授权码"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "token": "jwt-token",
    "user": {
      "_id": "user-id",
      "username": "user123",
      "nickname": "昵称",
      "avatar": "头像URL"
    }
  }
}
```

### 2. 管理员登录

**接口**: `POST /auth/admin-login`

**请求参数**:
```json
{
  "username": "admin",
  "password": "password"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "token": "jwt-token",
    "admin": {
      "_id": "admin-id",
      "username": "admin",
      "role": "admin"
    }
  }
}
```

## 用户接口

### 1. 获取用户列表（管理员）

**接口**: `GET /users`

**权限**: 管理员

**查询参数**:
- `page`: 页码（默认1）
- `limit`: 每页数量（默认20）
- `search`: 搜索关键词
- `status`: 状态筛选（active/disabled）

**响应**:
```json
{
  "success": true,
  "data": {
    "users": [...],
    "total": 100,
    "page": 1,
    "limit": 20
  }
}
```

### 2. 获取用户详情

**接口**: `GET /users/:id`

**权限**: 管理员

**响应**:
```json
{
  "success": true,
  "data": {
    "_id": "user-id",
    "username": "user123",
    "nickname": "昵称",
    "status": "active",
    "borrowLimit": 5
  }
}
```

### 3. 更新用户状态

**接口**: `PUT /users/:id/status`

**权限**: 管理员

**请求参数**:
```json
{
  "status": "active" // 或 "disabled"
}
```

### 4. 获取用户借阅统计

**接口**: `GET /users/:id/borrow-stats`

**权限**: 管理员

**响应**:
```json
{
  "success": true,
  "data": {
    "totalBorrows": 10,
    "currentBorrows": 2,
    "returnedBorrows": 8,
    "borrowLimit": 5
  }
}
```

### 5. 获取用户借阅记录

**接口**: `GET /users/:id/borrows`

**权限**: 管理员

**查询参数**:
- `page`: 页码
- `limit`: 每页数量
- `status`: 状态筛选

## 图书接口

### 1. 获取图书列表

**接口**: `GET /books`

**查询参数**:
- `page`: 页码
- `limit`: 每页数量
- `search`: 搜索关键词
- `category`: 分类筛选
- `status`: 状态筛选

**响应**:
```json
{
  "success": true,
  "data": {
    "books": [...],
    "total": 200,
    "page": 1,
    "limit": 20
  }
}
```

### 2. 获取图书详情

**接口**: `GET /books/:id`

**响应**:
```json
{
  "success": true,
  "data": {
    "_id": "book-id",
    "title": "书名",
    "author": "作者",
    "isbn": "ISBN",
    "category": "分类",
    "totalCopies": 10,
    "availableCopies": 5
  }
}
```

### 3. 创建图书（管理员）

**接口**: `POST /books`

**权限**: 管理员

**请求参数**:
```json
{
  "title": "书名",
  "author": "作者",
  "isbn": "ISBN",
  "publisher": "出版社",
  "category": "分类",
  "description": "描述",
  "totalCopies": 10
}
```

### 4. 更新图书（管理员）

**接口**: `PUT /books/:id`

**权限**: 管理员

### 5. 删除图书（管理员）

**接口**: `DELETE /books/:id`

**权限**: 管理员

### 6. 搜索图书

**接口**: `GET /books/search`

**查询参数**:
- `keyword`: 搜索关键词
- `category`: 分类
- `page`: 页码
- `limit`: 每页数量

## 借阅接口

### 1. 创建借阅申请

**接口**: `POST /borrows`

**请求参数**:
```json
{
  "bookId": "book-id"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "_id": "borrow-id",
    "status": "pending",
    "borrowDate": "2024-12-31T00:00:00.000Z"
  }
}
```

### 2. 获取借阅列表

**接口**: `GET /borrows`

**查询参数**:
- `page`: 页码
- `limit`: 每页数量
- `status`: 状态筛选
- `userId`: 用户ID筛选

### 3. 获取我的借阅记录

**接口**: `GET /borrows/my`

**权限**: 已登录用户

### 4. 审核借阅申请（管理员）

**接口**: `PUT /borrows/:id/approve`

**权限**: 管理员

**请求参数**:
```json
{
  "approved": true, // 或 false
  "reason": "拒绝原因（可选）"
}
```

### 5. 归还图书

**接口**: `PUT /borrows/:id/return`

**响应**:
```json
{
  "success": true,
  "data": {
    "_id": "borrow-id",
    "status": "returned",
    "returnDate": "2024-12-31T00:00:00.000Z"
  }
}
```

### 6. 获取待审核列表（管理员）

**接口**: `GET /borrows/pending`

**权限**: 管理员

## 阅读进度接口

### 1. 保存阅读进度

**接口**: `POST /reading-progress`

**请求参数**:
```json
{
  "bookId": "book-id",
  "currentPage": 50,
  "totalPages": 200
}
```

### 2. 获取阅读进度

**接口**: `GET /reading-progress/:bookId`

**响应**:
```json
{
  "success": true,
  "data": {
    "bookId": "book-id",
    "currentPage": 50,
    "totalPages": 200,
    "progress": 25
  }
}
```

### 3. 获取我的阅读记录

**接口**: `GET /reading-progress/my`

## 推荐接口

### 1. 获取个性化推荐

**接口**: `GET /recommendations/personalized`

**查询参数**:
- `limit`: 返回数量（默认10）

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "book-id",
      "title": "书名",
      "score": 0.95
    }
  ]
}
```

### 2. 获取热门推荐

**接口**: `GET /recommendations/hot`

### 3. 获取相似图书

**接口**: `GET /recommendations/similar/:bookId`

## 智能对话接口

### 1. 发送消息

**接口**: `POST /chat`

**请求参数**:
```json
{
  "message": "用户消息"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "reply": "AI回复",
    "intent": "search",
    "books": []
  }
}
```

## 统计接口

### 1. 获取总体统计（管理员）

**接口**: `GET /statistics/overall`

**权限**: 管理员

**响应**:
```json
{
  "success": true,
  "data": {
    "totalUsers": 1000,
    "totalBooks": 5000,
    "totalBorrows": 10000,
    "activeBorrows": 500
  }
}
```

### 2. 获取概览统计（管理员）

**接口**: `GET /statistics/overview`

**权限**: 管理员

**查询参数**:
- `startDate`: 开始日期
- `endDate`: 结束日期

**响应**:
```json
{
  "success": true,
  "data": {
    "totalUsers": 1000,
    "totalBooks": 5000,
    "totalBorrows": 500,
    "userGrowth": 10.5,
    "borrowGrowth": 15.2,
    "utilizationRate": 45.5
  }
}
```

### 3. 获取借阅趋势（管理员）

**接口**: `GET /statistics/borrows/trend`

**权限**: 管理员

**查询参数**:
- `startDate`: 开始日期
- `endDate`: 结束日期
- `period`: 统计维度（day/week/month）

**响应**:
```json
{
  "success": true,
  "data": {
    "dates": ["2024-12-01", "2024-12-02"],
    "pending": [10, 15],
    "borrowed": [20, 25],
    "returned": [18, 22]
  }
}
```

### 4. 获取用户活跃度（管理员）

**接口**: `GET /statistics/users/activity`

**权限**: 管理员

### 5. 获取图书分类分布（管理员）

**接口**: `GET /statistics/books/categories`

**权限**: 管理员

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "category": "文学",
      "count": 500
    },
    {
      "category": "科技",
      "count": 300
    }
  ]
}
```

### 6. 获取热门图书（管理员）

**接口**: `GET /statistics/books/hot`

**权限**: 管理员

**查询参数**:
- `limit`: 返回数量（默认10）

### 7. 获取活跃用户（管理员）

**接口**: `GET /statistics/users/active`

**权限**: 管理员

**查询参数**:
- `limit`: 返回数量（默认10）
- `startDate`: 开始日期
- `endDate`: 结束日期

### 8. 导出报表（管理员）

**接口**: `GET /statistics/export`

**权限**: 管理员

**查询参数**:
- `type`: 报表类型（borrow/user/book/overall）
- `format`: 格式（json/csv）
- `startDate`: 开始日期
- `endDate`: 结束日期

## 错误码

| 错误码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器错误 |

## 错误响应格式

```json
{
  "success": false,
  "code": 400,
  "message": "错误信息",
  "timestamp": "2024-12-31T00:00:00.000Z"
}
```

## 分页说明

所有列表接口都支持分页，使用以下参数：
- `page`: 页码，从1开始
- `limit`: 每页数量，默认20，最大100

响应格式：
```json
{
  "success": true,
  "data": {
    "items": [...],
    "total": 总数,
    "page": 当前页,
    "limit": 每页数量,
    "totalPages": 总页数
  }
}
```

## 速率限制

- 普通用户: 100次/分钟
- 管理员: 200次/分钟

超过限制返回429状态码。

## 注意事项

1. 所有时间使用ISO 8601格式
2. 所有ID使用MongoDB ObjectId格式
3. 文件上传大小限制为10MB
4. Token有效期为7天
5. 建议使用HTTPS协议

---

**文档版本**: v1.0  
**最后更新**: 2024年12月31日
