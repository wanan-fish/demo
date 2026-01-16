const express = require('express')
const router = express.Router()
const { authMiddleware } = require('../middleware/auth')
const chatController = require('../controllers/chatController')

// 智能对话
router.post('/', authMiddleware, chatController.handleMessage)

// 获取对话历史
router.get('/history/:userId', authMiddleware, chatController.getChatHistory)

module.exports = router
