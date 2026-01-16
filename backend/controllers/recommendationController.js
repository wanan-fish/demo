const Book = require('../models/Book')
const Borrow = require('../models/Borrow')
const ReadingProgress = require('../models/ReadingProgress')

/**
 * 推荐控制器
 * 实现个性化图书推荐算法
 */
class RecommendationController {
  /**
   * 获取个性化推荐
   * 基于用户借阅历史和阅读进度推荐图书
   */
  async getPersonalizedRecommendations(req, res, next) {
    try {
      const { userId } = req.params
      const { limit = 10 } = req.query

      // 获取用户借阅历史
      const borrowHistory = await Borrow.getUserBorrows(userId)
      
      // 获取用户阅读进度
      const readingHistory = await ReadingProgress.getByUserId(userId)

      // 提取用户喜好的分类和标签
      const borrowedBookIds = borrowHistory.map(b => b.bookId)
      const readBookIds = readingHistory.map(r => r.bookId)
      const allBookIds = [...new Set([...borrowedBookIds, ...readBookIds])]

      let userPreferences = { categories: [], tags: [] }
      
      if (allBookIds.length > 0) {
        const userBooks = await Book.findByIds(allBookIds)
        
        // 统计分类和标签频率
        const categoryCount = {}
        const tagCount = {}
        
        userBooks.forEach(book => {
          if (book.category) {
            categoryCount[book.category] = (categoryCount[book.category] || 0) + 1
          }
          if (book.tags && book.tags.length > 0) {
            book.tags.forEach(tag => {
              tagCount[tag] = (tagCount[tag] || 0) + 1
            })
          }
        })

        // 获取最常见的分类和标签
        userPreferences.categories = Object.keys(categoryCount)
          .sort((a, b) => categoryCount[b] - categoryCount[a])
          .slice(0, 3)
        
        userPreferences.tags = Object.keys(tagCount)
          .sort((a, b) => tagCount[b] - tagCount[a])
          .slice(0, 5)
      }

      // 基于用户偏好推荐图书
      let recommendations = []
      
      if (userPreferences.categories.length > 0 || userPreferences.tags.length > 0) {
        // 基于内容的推荐
        recommendations = await Book.search({
          categories: userPreferences.categories,
          tags: userPreferences.tags,
          excludeIds: allBookIds,
          limit: parseInt(limit),
          simple: true
        })
      }

      // 如果推荐不足，补充热门图书
      if (recommendations.length < limit) {
        const popularBooks = await Book.getPopular(limit - recommendations.length, allBookIds)
        recommendations = [...recommendations, ...popularBooks]
      }

      res.json({
        success: true,
        code: 200,
        message: '获取推荐成功',
        data: {
          books: recommendations,
          preferences: userPreferences,
          total: recommendations.length
        },
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * 获取热门图书推荐
   * 基于借阅次数排序
   */
  async getPopularRecommendations(req, res, next) {
    try {
      const { limit = 10 } = req.query

      const popularBooks = await Book.getPopular(parseInt(limit))

      res.json({
        success: true,
        code: 200,
        message: '获取热门图书成功',
        data: {
          books: popularBooks,
          total: popularBooks.length
        },
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * 获取相似图书推荐
   * 基于图书分类和标签
   */
  async getSimilarRecommendations(req, res, next) {
    try {
      const { bookId } = req.params
      const { limit = 10 } = req.query

      const book = await Book.findById(bookId)
      if (!book) {
        return res.status(404).json({
          success: false,
          code: 404,
          message: '图书不存在',
          data: null,
          timestamp: new Date().toISOString()
        })
      }

      // 查找相似图书
      const similarBooks = await Book.search({
        categories: book.category ? [book.category] : [],
        tags: book.tags || [],
        excludeIds: [bookId],
        limit: parseInt(limit),
        simple: true
      })

      res.json({
        success: true,
        code: 200,
        message: '获取相似图书成功',
        data: {
          books: similarBooks,
          total: similarBooks.length
        },
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = new RecommendationController()
