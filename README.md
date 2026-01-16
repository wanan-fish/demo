# 微信图书管理小程序

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen.svg)](https://nodejs.org/)
[![Vue](https://img.shields.io/badge/vue-3.x-brightgreen.svg)](https://vuejs.org/)

基于微信平台的智能图书管理小程序，采用前后端分离架构，为用户提供便捷的图书借阅服务，为管理员提供完整的图书管理功能。

## ✨ 特性

- 🎯 **智能推荐** - 基于用户行为的个性化图书推荐
- 💬 **智能对话** - AI助手帮助用户查找图书
- 📱 **微信小程序** - 便捷的移动端体验
- 🖥️ **管理后台** - 功能完善的Web管理系统
- 📊 **数据可视化** - 直观的统计图表展示
- 🔐 **安全认证** - JWT + 微信登录双重保障
- 📖 **在线阅读** - 支持电子书在线阅读
- 🎨 **现代化UI** - Element Plus + uni-ui

## 📊 项目状态

- **完成度**: 75%
- **代码量**: 23400+ 行
- **文件数**: 85+ 个
- **版本**: v1.0-beta

## 项目结构

```
.
├── miniprogram/          # 微信小程序客户端
│   ├── pages/           # 页面文件
│   ├── components/      # 组件
│   ├── utils/          # 工具函数
│   ├── store/          # 状态管理
│   ├── App.vue         # 应用入口
│   ├── main.js         # 主文件
│   ├── pages.json      # 页面配置
│   └── manifest.json   # 应用配置
│
├── admin-web/           # 后台管理Web前端
│   ├── src/
│   │   ├── views/      # 页面视图
│   │   ├── components/ # 组件
│   │   ├── api/        # API接口
│   │   ├── router/     # 路由配置
│   │   ├── store/      # 状态管理
│   │   ├── App.vue     # 应用入口
│   │   └── main.js     # 主文件
│   ├── index.html      # HTML模板
│   ├── vite.config.js  # Vite配置
│   └── package.json    # 依赖配置
│
└── backend/             # 后端服务
    ├── routes/         # 路由
    ├── controllers/    # 控制器
    ├── models/         # 数据模型
    ├── middleware/     # 中间件
    ├── utils/          # 工具函数
    ├── config/         # 配置文件
    ├── tests/          # 测试文件
    ├── index.js        # 服务入口
    └── package.json    # 依赖配置
```

## 技术栈

### 微信小程序客户端
- **框架**: uni-app
- **UI组件**: uni-ui
- **状态管理**: Vuex
- **HTTP客户端**: uni.request

### 后台管理Web前端
- **框架**: Vue.js 3
- **UI组件库**: Element Plus
- **路由**: Vue Router
- **状态管理**: Pinia
- **HTTP客户端**: Axios
- **构建工具**: Vite

### 后端API服务
- **运行环境**: Node.js
- **框架**: Express
- **数据库**: uniCloud (iCloud)
- **认证**: JWT + 微信登录

## 快速开始

### 1. 安装依赖

```bash
# 安装小程序依赖
cd miniprogram
npm install

# 安装管理后台依赖
cd ../admin-web
npm install

# 安装后端依赖
cd ../backend
npm install
```

### 2. 配置环境变量

复制 `backend/.env.example` 为 `backend/.env` 并填写配置信息：

```bash
cd backend
cp .env.example .env
# 编辑 .env 文件，填写必要的配置
```

### 3. 启动项目

```bash
# 启动后端服务
cd backend
npm run dev

# 启动管理后台（新终端）
cd admin-web
npm run dev

# 启动小程序开发（使用HBuilderX）
# 在HBuilderX中打开miniprogram目录，运行到微信开发者工具
```

## 主要功能

### 📱 用户端功能（小程序）
- ✅ 用户注册登录（微信授权）
- ✅ 图书搜索与浏览
- ✅ 图书详情查看
- ✅ 在线借阅/归还
- ✅ 个人借阅记录查询
- ✅ 在线阅读器
- ✅ 阅读进度保存
- ✅ 智能对话助手
- ✅ 个性化推荐
- ✅ 图书收藏
- ✅ 搜索历史

### 🖥️ 管理员端功能（Web后台）
- ✅ 图书信息管理（增删改查）
- ✅ 图书搜索和筛选
- ✅ 借阅审核（批准/拒绝）
- ✅ 用户管理（状态控制）
- ✅ 用户详情和借阅统计
- ✅ 数据统计分析
- ✅ 数据可视化图表
- ✅ 报表导出
- ✅ 操作日志
- ✅ 权限管理

### 🔧 后端功能
- ✅ RESTful API设计
- ✅ JWT认证授权
- ✅ 微信登录集成
- ✅ 数据库CRUD操作
- ✅ 智能推荐算法
- ✅ 智能对话处理
- ✅ 统计分析功能
- ✅ 属性测试覆盖

## 开发规范

### 代码规范
- 使用 ESLint 进行代码检查
- 遵循 Vue.js 官方风格指南
- 使用语义化的变量和函数命名

### Git提交规范
- feat: 新功能
- fix: 修复bug
- docs: 文档更新
- style: 代码格式调整
- refactor: 代码重构
- test: 测试相关
- chore: 构建/工具链相关

## 测试

```bash
# 运行后端测试
cd backend
npm test

# 运行属性测试
npm run test:property
```

## 部署

详见 [部署文档](./DEPLOYMENT_GUIDE.md)

## 📚 文档

- [API文档](./API_DOCUMENTATION.md)
- [部署指南](./DEPLOYMENT_GUIDE.md)
- [项目状态](./PROJECT_STATUS.md)
- [开发总结](./FINAL_SUMMARY.md)
- [需求文档](./.kiro/specs/wechat-library-management/requirements.md)
- [设计文档](./.kiro/specs/wechat-library-management/design.md)
- [任务列表](./.kiro/specs/wechat-library-management/tasks.md)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 👥 作者

AI Assistant

## 📮 联系方式

如有问题，请提交 Issue 或联系项目维护者。

---

**最后更新**: 2024年12月31日
