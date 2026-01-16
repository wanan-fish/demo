const { collections } = require('../config/database')

/**
 * 阅读进度数据模型
 */
class ReadingProgress {
  /**
   * 保存或更新阅读进度
   * @param {Object} progressData 进度数据
   */
  static async saveProgress(progressData) {
    const { readingProgress } = collections
    
    const { userId, bookId, currentPage, totalPages } = progressData
    
    // 计算进度百分比
    const progress = totalPages > 0 ? Math.round((currentPage / totalPages) * 100) : 0
    
    // 查找是否已存在进度记录
    const existing = await this.findByUserAndBook(userId, bookId)
    
    if (existing) {
      // 更新现有记录
      const updateData = {
        currentPage,
        totalPages,
        progress,
        lastReadAt: new Date(),
        updatedAt: new Date()
      }
      
      await readingProgress.doc(existing._id).update(updateData)
      return { _id: existing._id, ...existing, ...updateData }
    } else {
      // 创建新记录
      const newProgress = {
        userId,
        bookId,
        currentPage,
        totalPages,
        progress,
        lastReadAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      const result = await readingProgress.add(newProgress)
      return { _id: result.id, ...newProgress }
    }
  }
  
  /**
   * 根据用户和图书查找进度
   * @param {String} userId 用户ID
   * @param {String} bookId 图书ID
   */
  static async findByUserAndBook(userId, bookId) {
    const { readingProgress } = collections
    
    const result = await readingProgress.where({
      userId,
      bookId
    }).get()
    
    return result.data[0] || null
  }
  
  /**
   * 获取用户的所有阅读进度
   * @param {String} userId 用户ID
   * @param {Object} options 查询选项
   */
  static async getUserProgress(userId, options = {}) {
    const { readingProgress } = collections
    const { page = 1, limit = 10 } = options
    
    const skip = (page - 1) * limit
    const result = await readingProgress
      .where({ userId })
      .skip(skip)
      .limit(limit)
      .orderBy('lastReadAt', 'desc')
      .get()
    
    const countResult = await readingProgress
      .where({ userId })
      .count()
    
    // 关联图书信息
    const progressWithBooks = await this.populateBooks(result.data)
    
    return {
      list: progressWithBooks,
      total: countResult.total
    }
  }
  
  /**
   * 删除阅读进度
   * @param {String} userId 用户ID
   * @param {String} bookId 图书ID
   */
  static async deleteProgress(userId, bookId) {
    const { readingProgress } = collections
    
    const existing = await this.findByUserAndBook(userId, bookId)
    if (!existing) {
      throw new Error('阅读进度不存在')
    }
    
    await readingProgress.doc(existing._id).remove()
    return true
  }
  
  /**
   * 关联图书信息
   * @param {Array} progressList 进度列表
   */
  static async populateBooks(progressList) {
    const Book = require('./Book')
    
    const result = []
    for (const progress of progressList) {
      const book = await Book.findById(progress.bookId)
      result.push({
        ...progress,
        book: book || null
      })
    }
    
    return result
  }
  
  /**
   * 验证进度数据
   * @param {Object} progressData 进度数据
   */
  static validate(progressData) {
    const errors = []
    
    if (!progressData.userId) {
      errors.push('用户ID是必填字段')
    }
    
    if (!progressData.bookId) {
      errors.push('图书ID是必填字段')
    }
    
    if (progressData.currentPage !== undefined) {
      if (typeof progressData.currentPage !== 'number' || progressData.currentPage < 0) {
        errors.push('当前页码必须是非负数')
      }
    }
    
    if (progressData.totalPages !== undefined) {
      if (typeof progressData.totalPages !== 'number' || progressData.totalPages < 0) {
        errors.push('总页数必须是非负数')
      }
    }
    
    if (progressData.currentPage !== undefined && 
        progressData.totalPages !== undefined &&
        progressData.currentPage > progressData.totalPages) {
      errors.push('当前页码不能超过总页数')
    }
    
    if (progressData.progress !== undefined) {
      if (typeof progressData.progress !== 'number' || 
          progressData.progress < 0 || 
          progressData.progress > 100) {
        errors.push('进度百分比必须在0-100之间')
      }
    }
    
    return {
      valid: errors.length === 0,
      errors
    }
  }
  
  /**
   * 批量获取图书的阅读进度
   * @param {String} userId 用户ID
   * @param {Array} bookIds 图书ID列表
   */
  static async getBatchProgress(userId, bookIds) {
    const { readingProgress } = collections
    
    const result = await readingProgress.where({
      userId,
      bookId: { $in: bookIds }
    }).get()
    
    // 转换为Map便于查找
    const progressMap = {}
    result.data.forEach(progress => {
      progressMap[progress.bookId] = progress
    })
    
    return progressMap
  }
  
  /**
   * 获取最近阅读的图书
   * @param {String} userId 用户ID
   * @param {Number} limit 数量限制
   */
  static async getRecentReading(userId, limit = 5) {
    const { readingProgress } = collections
    
    const result = await readingProgress
      .where({ userId })
      .orderBy('lastReadAt', 'desc')
      .limit(limit)
      .get()
    
    // 关联图书信息
    const progressWithBooks = await this.populateBooks(result.data)
    
    return progressWithBooks
  }

  /**
   * 根据用户ID获取所有阅读进度（不分页）
   * @param {String} userId 用户ID
   */
  static async getByUserId(userId) {
    const { readingProgress } = collections
    
    const result = await readingProgress
      .where({ userId })
      .orderBy('lastReadAt', 'desc')
      .get()
    
    return result.data || []
  }
}

module.exports = ReadingProgress
