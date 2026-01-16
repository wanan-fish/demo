const ReadingProgress = require('../models/ReadingProgress')
const { success, error, paginated } = require('../utils/response')
const { AppError } = require('../config/errors')

/**
 * 保存阅读进度
 */
async function saveProgress(req, res, next) {
  try {
    const { bookId, currentPage, totalPages } = req.body
    const userId = req.user.id
    
    // 验证数据
    const validation = ReadingProgress.validate({
      userId,
      bookId,
      currentPage,
      totalPages
    })
    
    if (!validation.valid) {
      throw new AppError('INVALID_PARAMS', validation.errors.join(', '))
    }
    
    const progress = await ReadingProgress.saveProgress({
      userId,
      bookId,
      currentPage,
      totalPages
    })
    
    success(res, progress, '阅读进度已保存')
  } catch (err) {
    next(err)
  }
}

/**
 * 获取阅读进度
 */
async function getProgress(req, res, next) {
  try {
    const { bookId } = req.params
    const userId = req.user.id
    
    const progress = await ReadingProgress.findByUserAndBook(userId, bookId)
    
    if (!progress) {
      // 如果没有进度记录，返回初始进度
      return success(res, {
        userId,
        bookId,
        currentPage: 0,
        totalPages: 0,
        progress: 0,
        lastReadAt: null
      })
    }
    
    success(res, progress)
  } catch (err) {
    next(err)
  }
}

/**
 * 获取用户所有阅读进度
 */
async function getUserProgress(req, res, next) {
  try {
    const userId = req.user.id
    const { page, limit } = req.pagination
    
    const result = await ReadingProgress.getUserProgress(userId, {
      page,
      limit
    })
    
    paginated(res, result.list, result.total, page, limit)
  } catch (err) {
    next(err)
  }
}

/**
 * 删除阅读进度
 */
async function deleteProgress(req, res, next) {
  try {
    const { bookId } = req.params
    const userId = req.user.id
    
    await ReadingProgress.deleteProgress(userId, bookId)
    
    success(res, { success: true }, '阅读进度已删除')
  } catch (err) {
    if (err.message.includes('不存在')) {
      next(new AppError('INVALID_PARAMS', err.message))
    } else {
      next(err)
    }
  }
}

/**
 * 获取最近阅读
 */
async function getRecentReading(req, res, next) {
  try {
    const userId = req.user.id
    const limit = parseInt(req.query.limit) || 5
    
    const recentBooks = await ReadingProgress.getRecentReading(userId, limit)
    
    success(res, recentBooks)
  } catch (err) {
    next(err)
  }
}

/**
 * 批量获取阅读进度
 */
async function getBatchProgress(req, res, next) {
  try {
    const { bookIds } = req.body
    const userId = req.user.id
    
    if (!Array.isArray(bookIds) || bookIds.length === 0) {
      throw new AppError('INVALID_PARAMS', '图书ID列表不能为空')
    }
    
    const progressMap = await ReadingProgress.getBatchProgress(userId, bookIds)
    
    success(res, progressMap)
  } catch (err) {
    next(err)
  }
}

module.exports = {
  saveProgress,
  getProgress,
  getUserProgress,
  deleteProgress,
  getRecentReading,
  getBatchProgress
}
