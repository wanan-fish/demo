const express = require('express')
const router = express.Router()
const { authMiddleware } = require('../middleware/auth')
const { validatePagination } = require('../middleware/validator')
const {
  saveProgress,
  getProgress,
  getUserProgress,
  deleteProgress,
  getRecentReading,
  getBatchProgress
} = require('../controllers/readingProgressController')

// 保存阅读进度
router.post('/', authMiddleware, saveProgress)

// 获取阅读进度
router.get('/:bookId', authMiddleware, getProgress)

// 获取用户所有阅读进度
router.get('/user/all', authMiddleware, validatePagination, getUserProgress)

// 获取最近阅读
router.get('/user/recent', authMiddleware, getRecentReading)

// 批量获取阅读进度
router.post('/batch', authMiddleware, getBatchProgress)

// 删除阅读进度
router.delete('/:bookId', authMiddleware, deleteProgress)

module.exports = router
