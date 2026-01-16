const { collections } = require('../config/database')

/**
 * 图书数据模型
 */
class Book {
  /**
   * 创建图书
   * @param {Object} bookData 图书数据
   */
  static async create(bookData) {
    const { books } = collections
    
    // 验证数据
    const validation = this.validate(bookData)
    if (!validation.valid) {
      throw new Error(validation.errors.join(', '))
    }
    
    const book = {
      title: bookData.title,
      author: bookData.author,
      isbn: bookData.isbn || '',
      description: bookData.description || '',
      coverUrl: bookData.coverUrl || '',
      contentUrl: bookData.contentUrl || '',
      category: bookData.category || '',
      totalCopies: bookData.totalCopies || 1,
      availableCopies: bookData.availableCopies || bookData.totalCopies || 1,
      tags: bookData.tags || [],
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    const result = await books.add(book)
    return { _id: result.id, ...book }
  }
  
  /**
   * 根据ID查找图书
   * @param {String} bookId 图书ID
   */
  static async findById(bookId) {
    const { books } = collections
    const result = await books.doc(bookId).get()
    return result.data[0] || null
  }
  
  /**
   * 根据ISBN查找图书
   * @param {String} isbn ISBN号
   */
  static async findByISBN(isbn) {
    const { books } = collections
    const result = await books.where({ isbn }).get()
    return result.data[0] || null
  }
  
  /**
   * 更新图书信息
   * @param {String} bookId 图书ID
   * @param {Object} updateData 更新数据
   */
  static async update(bookId, updateData) {
    const { books } = collections
    
    // 验证数据
    const validation = this.validate(updateData, false)
    if (!validation.valid) {
      throw new Error(validation.errors.join(', '))
    }
    
    const data = {
      ...updateData,
      updatedAt: new Date()
    }
    
    await books.doc(bookId).update(data)
    return await this.findById(bookId)
  }
  
  /**
   * 删除图书
   * @param {String} bookId 图书ID
   */
  static async delete(bookId) {
    const { books, borrows } = collections
    
    // 检查是否有未归还的借阅记录
    const activeBorrowsResult = await borrows.where({
      bookId: bookId,
      status: 'borrowed'
    }).count()
    
    if (activeBorrowsResult.total > 0) {
      throw new Error('该图书有未归还的借阅记录，无法删除')
    }
    
    await books.doc(bookId).remove()
    return true
  }
  
  /**
   * 搜索图书
   * @param {Object} options 搜索选项
   */
  static async search(options = {}) {
    const { books } = collections
    const { 
      keyword = '', 
      category = '',
      categories = [],
      tags = [],
      excludeIds = [],
      page = 1, 
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = options
    
    let query = books
    
    // 排除指定ID
    if (excludeIds && excludeIds.length > 0) {
      query = query.where({
        _id: { $nin: excludeIds }
      })
    }
    
    // 关键词搜索（标题、作者、ISBN）
    if (keyword) {
      query = query.where({
        $or: [
          { title: new RegExp(keyword, 'i') },
          { author: new RegExp(keyword, 'i') },
          { isbn: new RegExp(keyword, 'i') }
        ]
      })
    }
    
    // 单个分类筛选
    if (category) {
      query = query.where({ category })
    }
    
    // 多个分类筛选
    if (categories && categories.length > 0) {
      query = query.where({
        category: { $in: categories }
      })
    }
    
    // 标签筛选
    if (tags && tags.length > 0) {
      query = query.where({
        tags: { $in: tags }
      })
    }
    
    // 排序
    query = query.orderBy(sortBy, sortOrder)
    
    // 分页
    const skip = (page - 1) * limit
    const result = await query
      .skip(skip)
      .limit(limit)
      .get()
    
    // 如果是简单查询（用于推荐），直接返回数组
    if (options.simple) {
      return result.data || []
    }
    
    // 获取总数
    const countResult = await query.count()
    
    return {
      list: result.data,
      total: countResult.total
    }
  }
  
  /**
   * 获取图书列表
   * @param {Object} options 查询选项
   */
  static async list(options = {}) {
    return await this.search(options)
  }
  
  /**
   * 更新图书库存
   * @param {String} bookId 图书ID
   * @param {Number} change 变化量（正数增加，负数减少）
   */
  static async updateStock(bookId, change) {
    const book = await this.findById(bookId)
    
    if (!book) {
      throw new Error('图书不存在')
    }
    
    const newAvailableCopies = book.availableCopies + change
    
    if (newAvailableCopies < 0) {
      throw new Error('可借数量不足')
    }
    
    if (newAvailableCopies > book.totalCopies) {
      throw new Error('可借数量不能超过总册数')
    }
    
    return await this.update(bookId, {
      availableCopies: newAvailableCopies
    })
  }
  
  /**
   * 检查图书是否可借
   * @param {String} bookId 图书ID
   */
  static async isAvailable(bookId) {
    const book = await this.findById(bookId)
    
    if (!book) {
      return { available: false, reason: '图书不存在' }
    }
    
    if (book.availableCopies <= 0) {
      return { available: false, reason: '图书已借完' }
    }
    
    return { available: true }
  }
  
  /**
   * 验证图书数据
   * @param {Object} bookData 图书数据
   * @param {Boolean} isCreate 是否为创建操作
   */
  static validate(bookData, isCreate = true) {
    const errors = []
    
    // 创建时必填字段
    if (isCreate) {
      if (!bookData.title || bookData.title.trim() === '') {
        errors.push('书名是必填字段')
      }
      
      if (!bookData.author || bookData.author.trim() === '') {
        errors.push('作者是必填字段')
      }
    }
    
    // 验证ISBN格式（如果提供）
    if (bookData.isbn && !/^(97[89])?\d{9}[\dX]$/.test(bookData.isbn.replace(/-/g, ''))) {
      errors.push('ISBN格式不正确')
    }
    
    // 验证册数
    if (bookData.totalCopies !== undefined) {
      if (typeof bookData.totalCopies !== 'number' || bookData.totalCopies < 0) {
        errors.push('总册数必须是非负数')
      }
    }
    
    if (bookData.availableCopies !== undefined) {
      if (typeof bookData.availableCopies !== 'number' || bookData.availableCopies < 0) {
        errors.push('可借册数必须是非负数')
      }
      
      if (bookData.totalCopies !== undefined && bookData.availableCopies > bookData.totalCopies) {
        errors.push('可借册数不能超过总册数')
      }
    }
    
    // 验证URL格式
    if (bookData.coverUrl && !this.isValidUrl(bookData.coverUrl)) {
      errors.push('封面URL格式不正确')
    }
    
    if (bookData.contentUrl && !this.isValidUrl(bookData.contentUrl)) {
      errors.push('内容URL格式不正确')
    }
    
    // 验证标签
    if (bookData.tags && !Array.isArray(bookData.tags)) {
      errors.push('标签必须是数组')
    }
    
    return {
      valid: errors.length === 0,
      errors
    }
  }
  
  /**
   * 验证URL格式
   * @param {String} url URL字符串
   */
  static isValidUrl(url) {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  /**
   * 根据ID数组查找图书
   * @param {Array} bookIds 图书ID数组
   */
  static async findByIds(bookIds) {
    if (!bookIds || bookIds.length === 0) {
      return []
    }

    const { books } = collections
    const result = await books.where({
      _id: { $in: bookIds }
    }).get()

    return result.data || []
  }

  /**
   * 获取热门图书
   * @param {Number} limit 数量限制
   * @param {Array} excludeIds 排除的图书ID
   */
  static async getPopular(limit = 10, excludeIds = []) {
    const { books, borrows } = collections

    // 统计每本书的借阅次数
    const borrowStats = await borrows.aggregate()
      .group({
        _id: '$bookId',
        count: { $sum: 1 }
      })
      .sort({ count: -1 })
      .limit(limit * 2) // 多获取一些以便过滤
      .end()

    if (!borrowStats.data || borrowStats.data.length === 0) {
      // 如果没有借阅记录，返回最新的图书
      const result = await books
        .where(excludeIds.length > 0 ? { _id: { $nin: excludeIds } } : {})
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .get()
      return result.data || []
    }

    // 获取热门图书的详细信息
    const popularBookIds = borrowStats.data
      .map(item => item._id)
      .filter(id => !excludeIds.includes(id))
      .slice(0, limit)

    return await this.findByIds(popularBookIds)
  }

  /**
   * 获取图书总数
   */
  static async count() {
    const { books } = collections
    const result = await books.count()
    return result.total || 0
  }

  /**
   * 获取可借图书数量
   */
  static async countAvailable() {
    const { books } = collections
    const result = await books.where({
      availableCopies: { $gt: 0 }
    }).count()
    return result.total || 0
  }

  /**
   * 获取分类分布
   */
  static async getCategoryDistribution() {
    const { books } = collections
    const result = await books.aggregate()
      .group({
        _id: '$category',
        count: { $sum: 1 }
      })
      .sort({ count: -1 })
      .end()

    return result.data || []
  }

  /**
   * 获取库存统计
   */
  static async getInventoryStats() {
    const { books } = collections
    
    const [totalBooks, availableBooks, borrowedBooks] = await Promise.all([
      this.count(),
      this.countAvailable(),
      books.where({ availableCopies: 0 }).count()
    ])

    return {
      total: totalBooks,
      available: availableBooks,
      borrowed: borrowedBooks.total || 0,
      utilization: totalBooks > 0 ? ((borrowedBooks.total || 0) / totalBooks * 100).toFixed(2) : 0
    }
  }
}

module.exports = Book
