const express = require('express')
const router = express.Router()
const { authMiddleware, adminMiddleware } = require('../middleware/auth')
const statisticsController = require('../controllers/statisticsController')

// 获取总体统计数据（管理员）
router.get('/overall', authMiddleware, adminMiddleware, statisticsController.getOverallStatistics)

// 获取概览统计（带增长率）
router.get('/overview', authMiddleware, adminMiddleware, statisticsController.getOverview)

// 获取借阅统计（管理员）
router.get('/borrows', authMiddleware, adminMiddleware, statisticsController.getBorrowStatistics)

// 获取借阅趋势
router.get('/borrows/trend', authMiddleware, adminMiddleware, statisticsController.getBorrowTrend)

// 获取用户统计（管理员）
router.get('/users', authMiddleware, adminMiddleware, statisticsController.getUserStatistics)

// 获取用户活跃度
router.get('/users/activity', authMiddleware, adminMiddleware, statisticsController.getUserActivity)

// 获取活跃用户排行
router.get('/users/active', authMiddleware, adminMiddleware, statisticsController.getActiveUsers)

// 获取图书统计（管理员）
router.get('/books', authMiddleware, adminMiddleware, statisticsController.getBookStatistics)

// 获取图书分类分布
router.get('/books/categories', authMiddleware, adminMiddleware, statisticsController.getCategoryDistribution)

// 获取热门图书
router.get('/books/hot', authMiddleware, adminMiddleware, statisticsController.getHotBooks)

// 导出报表（管理员）
router.get('/export', authMiddleware, adminMiddleware, statisticsController.exportReport)

module.exports = router
