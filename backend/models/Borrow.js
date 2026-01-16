const { collections } = require('../config/database')

/**
 * 借阅记录数据模型
 */
class Borrow {
  /**
   * 创建借阅记录
   * @param {Object} borrowData 借阅数据
   */
  static async create(borrowData) {
    const { borrows } = collections
    
    const borrow = {
      userId: borrowData.userId,
      bookId: borrowData.bookId,
      status: 'pending', // 默认待审核状态
      borrowDate: null,
      dueDate: null,
      returnDate: null,
      approvedBy: null,
      approveDate: null,
      rejectReason: null,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    const result = await borrows.add(borrow)
    return { _id: result.id, ...borrow }
  }
  
  /**
   * 根据ID查找借阅记录
   * @param {String} borrowId 借阅记录ID
   */
  static async findById(borrowId) {
    const { borrows } = collections
    const result = await borrows.doc(borrowId).get()
    return result.data[0] || null
  }
  
  /**
   * 更新借阅记录
   * @param {String} borrowId 借阅记录ID
   * @param {Object} updateData 更新数据
   */
  static async update(borrowId, updateData) {
    const { borrows } = collections
    
    const data = {
      ...updateData,
      updatedAt: new Date()
    }
    
    await borrows.doc(borrowId).update(data)
    return await this.findById(borrowId)
  }
  
  /**
   * 审核借阅申请
   * @param {String} borrowId 借阅记录ID
   * @param {Boolean} approved 是否批准
   * @param {String} adminId 审核人ID
   * @param {String} reason 拒绝原因（可选）
   */
  static async approve(borrowId, approved, adminId, reason = null) {
    const borrow = await this.findById(borrowId)
    
    if (!borrow) {
      throw new Error('借阅记录不存在')
    }
    
    if (borrow.status !== 'pending') {
      throw new Error('该借阅记录已处理')
    }
    
    const updateData = {
      approvedBy: adminId,
      approveDate: new Date()
    }
    
    if (approved) {
      // 批准：设置借阅日期和应还日期（默认30天）
      const borrowDate = new Date()
      const dueDate = new Date()
      dueDate.setDate(dueDate.getDate() + 30)
      
      updateData.status = 'borrowed'
      updateData.borrowDate = borrowDate
      updateData.dueDate = dueDate
      
      // 更新图书库存
      const Book = require('./Book')
      await Book.updateStock(borrow.bookId, -1)
    } else {
      // 拒绝
      updateData.status = 'rejected'
      updateData.rejectReason = reason || '未通过审核'
    }
    
    return await this.update(borrowId, updateData)
  }
  
  /**
   * 归还图书
   * @param {String} borrowId 借阅记录ID
   */
  static async returnBook(borrowId) {
    const borrow = await this.findById(borrowId)
    
    if (!borrow) {
      throw new Error('借阅记录不存在')
    }
    
    if (borrow.status !== 'borrowed') {
      throw new Error('该图书未处于借阅状态')
    }
    
    // 更新借阅记录
    const updateData = {
      status: 'returned',
      returnDate: new Date()
    }
    
    // 恢复图书库存
    const Book = require('./Book')
    await Book.updateStock(borrow.bookId, 1)
    
    return await this.update(borrowId, updateData)
  }
  
  /**
   * 获取用户借阅记录
   * @param {String} userId 用户ID
   * @param {Object} options 查询选项
   */
  static async getUserBorrows(userId, options = {}) {
    const { borrows } = collections
    const { 
      status = '', 
      page = 1, 
      limit = 10,
      startDate = null,
      endDate = null
    } = options
    
    let query = borrows.where({ userId })
    
    // 状态筛选
    if (status) {
      query = query.where({ status })
    }
    
    // 时间范围筛选
    if (startDate) {
      query = query.where({
        createdAt: { $gte: new Date(startDate) }
      })
    }
    
    if (endDate) {
      query = query.where({
        createdAt: { $lte: new Date(endDate) }
      })
    }
    
    // 分页
    const skip = (page - 1) * limit
    const result = await query
      .skip(skip)
      .limit(limit)
      .orderBy('createdAt', 'desc')
      .get()
    
    // 获取总数
    const countResult = await query.count()
    
    // 关联图书信息
    const borrowsWithBooks = await this.populateBooks(result.data)
    
    return {
      list: borrowsWithBooks,
      total: countResult.total
    }
  }
  
  /**
   * 获取待审核借阅列表
   * @param {Object} options 查询选项
   */
  static async getPendingBorrows(options = {}) {
    const { borrows } = collections
    const { page = 1, limit = 10 } = options
    
    const skip = (page - 1) * limit
    const result = await borrows
      .where({ status: 'pending' })
      .skip(skip)
      .limit(limit)
      .orderBy('createdAt', 'asc')
      .get()
    
    const countResult = await borrows
      .where({ status: 'pending' })
      .count()
    
    // 关联用户和图书信息
    const borrowsWithDetails = await this.populateDetails(result.data)
    
    return {
      list: borrowsWithDetails,
      total: countResult.total
    }
  }
  
  /**
   * 获取所有借阅记录
   * @param {Object} options 查询选项
   */
  static async list(options = {}) {
    const { borrows } = collections
    const { 
      status = '', 
      page = 1, 
      limit = 10,
      userId = '',
      bookId = ''
    } = options
    
    let query = borrows
    
    // 用户筛选
    if (userId) {
      query = query.where({ userId })
    }
    
    // 图书筛选
    if (bookId) {
      query = query.where({ bookId })
    }
    
    // 状态筛选
    if (status) {
      query = query.where({ status })
    }
    
    // 分页
    const skip = (page - 1) * limit
    const result = await query
      .skip(skip)
      .limit(limit)
      .orderBy('createdAt', 'desc')
      .get()
    
    const countResult = await query.count()
    
    // 关联详细信息
    const borrowsWithDetails = await this.populateDetails(result.data)
    
    return {
      list: borrowsWithDetails,
      total: countResult.total
    }
  }
  
  /**
   * 关联图书信息
   * @param {Array} borrows 借阅记录列表
   */
  static async populateBooks(borrows) {
    const Book = require('./Book')
    
    const result = []
    for (const borrow of borrows) {
      const book = await Book.findById(borrow.bookId)
      result.push({
        ...borrow,
        book: book || null
      })
    }
    
    return result
  }
  
  /**
   * 关联用户和图书信息
   * @param {Array} borrows 借阅记录列表
   */
  static async populateDetails(borrows) {
    const User = require('./User')
    const Book = require('./Book')
    
    const result = []
    for (const borrow of borrows) {
      const user = await User.findById(borrow.userId)
      const book = await Book.findById(borrow.bookId)
      
      result.push({
        ...borrow,
        user: user || null,
        book: book || null
      })
    }
    
    return result
  }
  
  /**
   * 检查用户是否已借阅该图书
   * @param {String} userId 用户ID
   * @param {String} bookId 图书ID
   */
  static async hasActiveBorrow(userId, bookId) {
    const { borrows } = collections
    
    const result = await borrows.where({
      userId,
      bookId,
      status: 'borrowed'
    }).count()
    
    return result.total > 0
  }
  
  /**
   * 获取用户当前借阅数量
   * @param {String} userId 用户ID
   */
  static async getActiveBorrowCount(userId) {
    const { borrows } = collections
    
    const result = await borrows.where({
      userId,
      status: 'borrowed'
    }).count()
    
    return result.total
  }
  
  /**
   * 验证借阅数据
   * @param {Object} borrowData 借阅数据
   */
  static validate(borrowData) {
    const errors = []
    
    if (!borrowData.userId) {
      errors.push('用户ID是必填字段')
    }
    
    if (!borrowData.bookId) {
      errors.push('图书ID是必填字段')
    }
    
    if (borrowData.status && 
        !['pending', 'approved', 'borrowed', 'returned', 'rejected'].includes(borrowData.status)) {
      errors.push('借阅状态无效')
    }
    
    return {
      valid: errors.length === 0,
      errors
    }
  }

  /**
   * 获取借阅总数
   */
  static async count() {
    const { borrows } = collections
    const result = await borrows.count()
    return result.total || 0
  }

  /**
   * 根据状态统计数量
   * @param {String} status 借阅状态
   */
  static async countByStatus(status) {
    const { borrows } = collections
    const result = await borrows.where({ status }).count()
    return result.total || 0
  }

  /**
   * 统计活跃用户数
   * @param {Date} since 起始日期
   */
  static async countActiveUsers(since) {
    const { borrows } = collections
    
    const result = await borrows.aggregate()
      .match({
        createdAt: { $gte: since }
      })
      .group({
        _id: '$userId'
      })
      .end()

    return result.data ? result.data.length : 0
  }

  /**
   * 获取时间段内的借阅统计
   * @param {Date} startDate 开始日期
   * @param {Date} endDate 结束日期
   * @param {String} groupBy 分组方式 (day/week/month)
   */
  static async getStatsByDateRange(startDate, endDate, groupBy = 'day') {
    const { borrows } = collections
    
    let dateFormat = '%Y-%m-%d'
    if (groupBy === 'week') {
      dateFormat = '%Y-W%U'
    } else if (groupBy === 'month') {
      dateFormat = '%Y-%m'
    }

    const result = await borrows.aggregate()
      .match({
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      })
      .group({
        _id: {
          $dateToString: {
            format: dateFormat,
            date: '$createdAt'
          }
        },
        count: { $sum: 1 }
      })
      .sort({ _id: 1 })
      .end()

    return result.data || []
  }

  /**
   * 获取状态分布
   * @param {Date} startDate 开始日期
   * @param {Date} endDate 结束日期
   */
  static async getStatusDistribution(startDate, endDate) {
    const { borrows } = collections
    
    const result = await borrows.aggregate()
      .match({
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      })
      .group({
        _id: '$status',
        count: { $sum: 1 }
      })
      .end()

    return result.data || []
  }

  /**
   * 获取热门图书
   * @param {Number} limit 数量限制
   * @param {Date} startDate 开始日期
   * @param {Date} endDate 结束日期
   */
  static async getPopularBooks(limit = 10, startDate = null, endDate = null) {
    const { borrows } = collections
    
    let matchStage = {}
    if (startDate && endDate) {
      matchStage = {
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      }
    }

    const result = await borrows.aggregate()
      .match(matchStage)
      .group({
        _id: '$bookId',
        count: { $sum: 1 }
      })
      .sort({ count: -1 })
      .limit(limit)
      .end()

    // 关联图书信息
    if (result.data && result.data.length > 0) {
      const Book = require('./Book')
      const booksWithDetails = []
      
      for (const item of result.data) {
        const book = await Book.findById(item._id)
        if (book) {
          booksWithDetails.push({
            ...book,
            borrowCount: item.count
          })
        }
      }
      
      return booksWithDetails
    }

    return []
  }

  /**
   * 获取用户活跃度统计
   * @param {Date} startDate 开始日期
   * @param {Date} endDate 结束日期
   */
  static async getUserActivityStats(startDate, endDate) {
    const { borrows } = collections
    
    const result = await borrows.aggregate()
      .match({
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      })
      .group({
        _id: '$userId',
        borrowCount: { $sum: 1 }
      })
      .end()

    // 统计活跃度分布
    const distribution = {
      veryActive: 0,  // 5次以上
      active: 0,      // 3-5次
      normal: 0,      // 1-2次
      inactive: 0     // 0次
    }

    if (result.data) {
      result.data.forEach(item => {
        if (item.borrowCount >= 5) {
          distribution.veryActive++
        } else if (item.borrowCount >= 3) {
          distribution.active++
        } else {
          distribution.normal++
        }
      })
    }

    return distribution
  }

  /**
   * 获取最活跃用户
   * @param {Number} limit 数量限制
   * @param {Date} startDate 开始日期
   * @param {Date} endDate 结束日期
   */
  static async getTopUsers(limit = 10, startDate = null, endDate = null) {
    const { borrows } = collections
    
    let matchStage = {}
    if (startDate && endDate) {
      matchStage = {
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      }
    }

    const result = await borrows.aggregate()
      .match(matchStage)
      .group({
        _id: '$userId',
        borrowCount: { $sum: 1 }
      })
      .sort({ borrowCount: -1 })
      .limit(limit)
      .end()

    // 关联用户信息
    if (result.data && result.data.length > 0) {
      const User = require('./User')
      const usersWithDetails = []
      
      for (const item of result.data) {
        const user = await User.findById(item._id)
        if (user) {
          usersWithDetails.push({
            ...user,
            borrowCount: item.borrowCount
          })
        }
      }
      
      return usersWithDetails
    }

    return []
  }
}

module.exports = Borrow
