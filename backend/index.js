require('dotenv').config()
const express = require('express')
const cors = require('cors')
const app = express()

// 中间件
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 路由
app.use('/api/auth', require('./routes/auth'))
app.use('/api/books', require('./routes/books'))
app.use('/api/borrows', require('./routes/borrows'))
app.use('/api/users', require('./routes/users'))
app.use('/api/reading-progress', require('./routes/readingProgress'))
app.use('/api/recommendations', require('./routes/recommendations'))
app.use('/api/chat', require('./routes/chat'))
app.use('/api/statistics', require('./routes/statistics'))

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({
    success: false,
    code: err.status || 500,
    message: err.message || '内部服务器错误',
    data: null,
    timestamp: new Date().toISOString()
  })
})

// 404处理
app.use((req, res) => {
  res.status(404).json({
    success: false,
    code: 404,
    message: '接口不存在',
    data: null,
    timestamp: new Date().toISOString()
  })
})

const PORT = process.env.PORT || 8080
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`)
})

module.exports = app
