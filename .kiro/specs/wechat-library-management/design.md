# 设计文档

## 概述

微信图书管理小程序采用前后端分离的架构设计，包含三个主要组件：微信小程序客户端、后台管理Web前端和后端API服务。系统使用HBuilder的iCloud数据库作为数据存储方案，实现完整的图书借阅管理功能。

## 架构

### 系统架构图

```mermaid
graph TB
    A[微信小程序客户端] --> D[后端API服务]
    B[后台管理Web前端] --> D
    C[管理员移动端] --> D
    D --> E[iCloud数据库]
    
    subgraph "前端层"
        A
        B
        C
    end
    
    subgraph "服务层"
        D
    end
    
    subgraph "数据层"
        E
    end
```

### 技术栈选择

**微信小程序客户端:**
- 框架: uni-app (支持微信小程序)
- UI组件: uni-ui
- 状态管理: Vuex
- HTTP客户端: uni.request

**后台管理Web前端:**
- 框架: Vue.js 3
- UI组件库: Element Plus
- 路由: Vue Router
- 状态管理: Pinia
- HTTP客户端: Axios

**后端API服务:**
- 运行环境: HBuilderX云函数
- 开发语言: JavaScript/Node.js
- 数据库: iCloud (HBuilder云数据库)
- 认证: 微信小程序登录 + JWT

## 组件和接口

### 微信小程序组件结构

```
miniprogram/
├── pages/
│   ├── index/           # 首页
│   ├── search/          # 图书搜索
│   ├── book-detail/     # 图书详情
│   ├── reader/          # 在线阅读器
│   ├── borrow-list/     # 借阅记录
│   ├── profile/         # 个人中心
│   └── chat/           # 智能对话
├── components/
│   ├── book-card/       # 图书卡片
│   ├── search-bar/      # 搜索栏
│   └── reader-controls/ # 阅读控制
├── utils/
│   ├── api.js          # API接口
│   ├── auth.js         # 认证工具
│   └── storage.js      # 本地存储
└── store/
    └── index.js        # 状态管理
```

### 后台管理前端组件结构

```
admin-web/
├── src/
│   ├── views/
│   │   ├── dashboard/   # 仪表板
│   │   ├── books/       # 图书管理
│   │   ├── users/       # 用户管理
│   │   ├── borrows/     # 借阅管理
│   │   └── statistics/  # 数据统计
│   ├── components/
│   │   ├── BookForm/    # 图书表单
│   │   ├── UserTable/   # 用户表格
│   │   └── Charts/      # 图表组件
│   ├── api/
│   │   └── index.js     # API接口
│   ├── router/
│   │   └── index.js     # 路由配置
│   └── store/
│       └── index.js     # 状态管理
```

### 后端API接口设计

#### 用户认证接口
```javascript
// 微信登录
POST /api/auth/wechat-login
Body: { code: string }
Response: { token: string, userInfo: object }

// 管理员登录
POST /api/auth/admin-login
Body: { username: string, password: string }
Response: { token: string, adminInfo: object }
```

#### 图书管理接口
```javascript
// 获取图书列表
GET /api/books?page=1&limit=10&search=keyword
Response: { books: array, total: number }

// 获取图书详情
GET /api/books/:id
Response: { book: object }

// 添加图书 (管理员)
POST /api/books
Body: { title, author, isbn, description, coverUrl, totalCopies }
Response: { book: object }

// 更新图书 (管理员)
PUT /api/books/:id
Body: { title, author, isbn, description, coverUrl, totalCopies }
Response: { book: object }

// 删除图书 (管理员)
DELETE /api/books/:id
Response: { success: boolean }
```

#### 借阅管理接口
```javascript
// 借阅图书
POST /api/borrows
Body: { bookId: string }
Response: { borrow: object }

// 归还图书
PUT /api/borrows/:id/return
Response: { borrow: object }

// 获取用户借阅记录
GET /api/borrows/user/:userId
Response: { borrows: array }

// 获取借阅审核列表 (管理员)
GET /api/borrows/pending
Response: { borrows: array }

// 审核借阅申请 (管理员)
PUT /api/borrows/:id/approve
Body: { approved: boolean, reason?: string }
Response: { borrow: object }
```

#### 智能服务接口
```javascript
// 获取个性化推荐
GET /api/recommendations/:userId
Response: { books: array }

// 智能对话
POST /api/chat
Body: { message: string, userId: string }
Response: { reply: string }
```

## 数据模型

### 用户模型 (User)
```javascript
{
  _id: ObjectId,
  openId: String,        // 微信openId
  nickName: String,      // 用户昵称
  avatarUrl: String,     // 头像URL
  phone: String,         // 手机号
  status: String,        // 用户状态: active, disabled
  borrowLimit: Number,   // 借阅限制
  createdAt: Date,
  updatedAt: Date
}
```

### 图书模型 (Book)
```javascript
{
  _id: ObjectId,
  title: String,         // 书名
  author: String,        // 作者
  isbn: String,          // ISBN号
  description: String,   // 描述
  coverUrl: String,      // 封面URL
  contentUrl: String,    // 电子书内容URL
  category: String,      // 分类
  totalCopies: Number,   // 总册数
  availableCopies: Number, // 可借册数
  tags: [String],        // 标签
  createdAt: Date,
  updatedAt: Date
}
```

### 借阅记录模型 (Borrow)
```javascript
{
  _id: ObjectId,
  userId: ObjectId,      // 用户ID
  bookId: ObjectId,      // 图书ID
  status: String,        // 状态: pending, approved, borrowed, returned, rejected
  borrowDate: Date,      // 借阅日期
  dueDate: Date,         // 应还日期
  returnDate: Date,      // 实际归还日期
  approvedBy: ObjectId,  // 审核人ID
  approveDate: Date,     // 审核日期
  rejectReason: String,  // 拒绝原因
  createdAt: Date,
  updatedAt: Date
}
```

### 阅读进度模型 (ReadingProgress)
```javascript
{
  _id: ObjectId,
  userId: ObjectId,      // 用户ID
  bookId: ObjectId,      // 图书ID
  currentPage: Number,   // 当前页码
  totalPages: Number,    // 总页数
  progress: Number,      // 阅读进度百分比
  lastReadAt: Date,      // 最后阅读时间
  createdAt: Date,
  updatedAt: Date
}
```

### 管理员模型 (Admin)
```javascript
{
  _id: ObjectId,
  username: String,      // 用户名
  password: String,      // 密码(加密)
  name: String,          // 姓名
  email: String,         // 邮箱
  role: String,          // 角色: super_admin, admin
  permissions: [String], // 权限列表
  createdAt: Date,
  updatedAt: Date
}
```

## 数据模型

### iCloud数据库表结构

#### 用户表 (uni-id-users)
- 利用uni-id内置用户系统
- 扩展字段: borrowLimit, status

#### 图书表 (books)
```javascript
{
  title: { type: String, required: true },
  author: { type: String, required: true },
  isbn: { type: String, unique: true },
  description: String,
  coverUrl: String,
  contentUrl: String,
  category: String,
  totalCopies: { type: Number, default: 1 },
  availableCopies: { type: Number, default: 1 },
  tags: [String],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

#### 借阅记录表 (borrows)
```javascript
{
  userId: { type: String, required: true },
  bookId: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'borrowed', 'returned', 'rejected'],
    default: 'pending'
  },
  borrowDate: Date,
  dueDate: Date,
  returnDate: Date,
  approvedBy: String,
  approveDate: Date,
  rejectReason: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

#### 阅读进度表 (reading_progress)
```javascript
{
  userId: { type: String, required: true },
  bookId: { type: String, required: true },
  currentPage: { type: Number, default: 0 },
  totalPages: Number,
  progress: { type: Number, default: 0 },
  lastReadAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

## 错误处理

### 错误码定义
```javascript
const ERROR_CODES = {
  // 认证错误
  AUTH_FAILED: { code: 401, message: '认证失败' },
  TOKEN_EXPIRED: { code: 401, message: 'Token已过期' },
  PERMISSION_DENIED: { code: 403, message: '权限不足' },
  
  // 业务错误
  BOOK_NOT_FOUND: { code: 404, message: '图书不存在' },
  BOOK_NOT_AVAILABLE: { code: 400, message: '图书不可借阅' },
  BORROW_LIMIT_EXCEEDED: { code: 400, message: '超出借阅限制' },
  ALREADY_BORROWED: { code: 400, message: '已借阅该图书' },
  
  // 系统错误
  DATABASE_ERROR: { code: 500, message: '数据库错误' },
  INTERNAL_ERROR: { code: 500, message: '内部服务器错误' }
};
```

### 统一错误响应格式
```javascript
{
  success: false,
  code: 400,
  message: "错误信息",
  data: null,
  timestamp: "2024-01-01T00:00:00.000Z"
}
```

### 错误处理策略
1. **前端错误处理**: 统一拦截器处理HTTP错误，用户友好的错误提示
2. **后端错误处理**: 全局异常捕获，错误日志记录
3. **数据验证**: 前后端双重验证，防止无效数据
4. **网络错误**: 自动重试机制，离线缓存支持

## 测试策略

### 单元测试
- **后端API测试**: 使用Jest测试框架，覆盖所有API接口
- **前端组件测试**: 使用Vue Test Utils测试关键组件
- **数据模型测试**: 验证数据模型的CRUD操作

### 集成测试
- **API集成测试**: 测试前后端接口对接
- **数据库集成测试**: 验证数据库操作的正确性
- **微信登录集成测试**: 测试微信授权登录流程

### 属性测试
使用fast-check库进行属性测试，验证系统的通用属性。

## 正确性属性

*属性是指在系统的所有有效执行中都应该成立的特征或行为——本质上是关于系统应该做什么的正式声明。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。*

### 属性反思

在分析所有可测试的验收标准后，我识别出以下需要合并或优化的冗余属性：

- 多个搜索相关属性（2.1, 7.4, 9.5）可以合并为通用搜索属性
- 分页功能属性（2.5, 5.4）可以合并为通用分页属性  
- 状态更新属性（3.1, 3.4, 8.2, 8.4）可以合并为状态一致性属性
- 数据显示属性（2.2, 2.3, 5.2）可以合并为数据完整性显示属性

### 核心正确性属性

**属性 1: 用户认证一致性**
*对于任何*用户认证操作，成功认证后系统应当返回有效token并正确设置用户会话状态
**验证需求: 1.2, 1.3, 1.4, 1.5**

**属性 2: 搜索结果相关性**
*对于任何*搜索关键词和数据集，返回的结果应当包含该关键词或相关匹配项
**验证需求: 2.1, 7.4, 9.5**

**属性 3: 数据显示完整性**
*对于任何*数据对象的显示，界面应当包含该对象的所有必需字段信息
**验证需求: 2.2, 2.3, 5.2**

**属性 4: 分页功能一致性**
*对于任何*分页请求，返回的数据量应当符合分页参数，且总数计算正确
**验证需求: 2.5, 5.4**

**属性 5: 借阅状态一致性**
*对于任何*借阅操作，图书的可借数量和借阅记录状态应当保持数据一致性
**验证需求: 3.1, 3.2, 3.4, 8.4**

**属性 6: 权限控制有效性**
*对于任何*用户权限检查，被禁用的用户应当无法执行需要权限的操作
**验证需求: 3.2, 9.2, 9.3**

**属性 7: 阅读进度持久性**
*对于任何*阅读会话，退出后重新进入应当从上次保存的位置继续
**验证需求: 4.3, 4.4**

**属性 8: 数据验证完整性**
*对于任何*数据提交操作，系统应当验证所有必填字段并拒绝无效数据
**验证需求: 7.1, 7.3**

**属性 9: 审核流程原子性**
*对于任何*审核操作，状态更新和通知发送应当作为原子操作完成
**验证需求: 8.1, 8.2, 8.3**

**属性 10: 统计数据准确性**
*对于任何*统计查询，计算结果应当与实际数据记录保持一致
**验证需求: 10.1, 10.2, 10.4**

**属性 11: API响应格式标准化**
*对于任何*API接口调用，响应数据应当符合预定义的JSON格式规范
**验证需求: 11.1, 11.3**

**属性 12: 推荐算法相关性**
*对于任何*用户的推荐请求，推荐结果应当基于用户历史行为和偏好数据
**验证需求: 6.1, 6.4**

**属性 13: 智能对话响应准确性**
*对于任何*图书相关查询，智能对话应当返回准确的图书信息和状态
**验证需求: 6.2, 6.3**

**属性 14: 操作日志完整性**
*对于任何*数据变更操作，系统应当记录完整的操作日志用于审计
**验证需求: 7.5**

**属性 15: 数据同步一致性**
*对于任何*关联数据的更新，相关记录应当同步更新以保持数据一致性
**验证需求: 9.4**

### 测试策略

**双重测试方法要求**:

系统必须同时包含单元测试和基于属性的测试方法：
- 单元测试验证具体示例、边界情况和错误条件
- 属性测试验证应在所有输入中保持的通用属性
- 两者共同提供全面覆盖：单元测试捕获具体错误，属性测试验证一般正确性

**单元测试要求**:

单元测试通常覆盖：
- 演示正确行为的具体示例
- 组件之间的集成点
- 单元测试很有用，但避免编写过多。属性测试的工作是处理大量输入的覆盖。

**基于属性的测试要求**:

- 必须为目标语言选择基于属性的测试库并在设计文档中指定。不得从头实现基于属性的测试。
- 应将每个基于属性的测试配置为运行至少100次迭代，因为属性测试过程是随机的。
- 必须使用注释标记每个基于属性的测试，明确引用设计文档中该基于属性测试实现的正确性属性。
- 必须使用以下确切格式标记每个基于属性的测试：'**功能: wechat-library-management, 属性 {编号}: {属性文本}**'
- 每个正确性属性必须由单个基于属性的测试实现。
- 必须在设计文档的测试策略部分明确这些要求。

**推荐的属性测试库**:
- JavaScript/Node.js: fast-check
- 配置每个属性测试运行100次迭代
- 每个测试必须标记对应的设计文档属性编号