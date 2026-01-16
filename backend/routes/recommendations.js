const express = require('express')
const router = express.Router()
const { authMiddleware } = require('../middleware/auth')
const recommendationController = require('../controllers/recommendationController')

// 获取个性化推荐
router.get('/personalized/:userId', authMiddleware, recommendationController.getPersonalizedRecommendations)

// 获取热门图书推荐
router.get('/popular', recommendationController.getPopularRecommendations)

// 获取相似图书推荐
router.get('/similar/:bookId', recommendationController.getSimilarRecommendations)

module.exports = router
