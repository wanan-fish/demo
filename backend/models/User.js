const { collections } = require('../config/database')

/**
 * 用户数据模型
 */
class User {
  /**
   * 创建用户
   * @param {Object} userData 用户数据
   */
  static async create(userData) {
    const { users } = collections
    
    const user = {
      openId: userData.openId,
      nickName: userData.nickName || '',
      avatarUrl: userData.avatarUrl || '',
      phone: userData.phone || '',
      status: 'active',
      borrowLimit: 5, // 默认借阅限制
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    const result = await users.add(user)
    return { _id: result.id, ...user }
  }
  
  /**
   * 根据ID查找用户
   * @param {String} userId 用户ID
   */
  static async findById(userId) {
    const { users } = collections
    const result = await users.doc(userId).get()
    return result.data[0] || null
  }
  
  /**
   * 根据openId查找用户
   * @param {String} openId 微信openId
   */
  static async findByOpenId(openId) {
    const { users } = collections
    const result = await users.where({
      openId: openId
    }).get()
    return result.data[0] || null
  }
  
  /**
   * 更新用户信息
   * @param {String} userId 用户ID
   * @param {Object} updateData 更新数据
   */
  static async update(userId, updateData) {
    const { users } = collections
    
    const data = {
      ...updateData,
      updatedAt: new Date()
    }
    
    await users.doc(userId).update(data)
    return await this.findById(userId)
  }
  
  /**
   * 更新用户状态
   * @param {String} userId 用户ID
   * @param {String} status 状态 (active/disabled)
   */
  static async updateStatus(userId, status) {
    return await this.update(userId, { status })
  }
  
  /**
   * 获取用户列表
   * @param {Object} options 查询选项
   */
  static async list(options = {}) {
    const { users } = collections
    const { page = 1, limit = 10, search = '', status = '' } = options
    
    let query = users
    
    // 搜索条件
    if (search) {
      query = query.where({
        nickName: new RegExp(search, 'i')
      })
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
    
    // 获取总数
    const countResult = await query.count()
    
    return {
      list: result.data,
      total: countResult.total
    }
  }
  
  /**
   * 验证用户数据
   * @param {Object} userData 用户数据
   */
  static validate(userData) {
    const errors = []
    
    if (!userData.openId) {
      errors.push('openId是必填字段')
    }
    
    if (userData.phone && !/^1[3-9]\d{9}$/.test(userData.phone)) {
      errors.push('手机号格式不正确')
    }
    
    if (userData.borrowLimit !== undefined) {
      if (typeof userData.borrowLimit !== 'number' || userData.borrowLimit < 0) {
        errors.push('借阅限制必须是非负数')
      }
    }
    
    if (userData.status && !['active', 'disabled'].includes(userData.status)) {
      errors.push('用户状态必须是active或disabled')
    }
    
    return {
      valid: errors.length === 0,
      errors
    }
  }
  
  /**
   * 检查用户是否可以借阅
   * @param {String} userId 用户ID
   */
  static async canBorrow(userId) {
    const user = await this.findById(userId)
    
    if (!user) {
      return { canBorrow: false, reason: '用户不存在' }
    }
    
    if (user.status === 'disabled') {
      return { canBorrow: false, reason: '用户已被禁用' }
    }
    
    // 检查当前借阅数量
    const { collections } = require('../config/database')
    const { borrows } = collections
    
    const activeBorrowsResult = await borrows.where({
      userId: userId,
      status: 'borrowed'
    }).count()
    
    if (activeBorrowsResult.total >= user.borrowLimit) {
      return { canBorrow: false, reason: '已达到借阅限制' }
    }
    
    return { canBorrow: true }
  }

  /**
   * 获取用户总数
   */
  static async count() {
    const { users } = collections
    const result = await users.count()
    return result.total || 0
  }

  /**
   * 获取用户增长统计
   * @param {Date} startDate 开始日期
   * @param {Date} endDate 结束日期
   */
  static async getGrowthStats(startDate, endDate) {
    const { users } = collections
    
    const result = await users.aggregate()
      .match({
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      })
      .group({
        _id: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: '$createdAt'
          }
        },
        count: { $sum: 1 }
      })
      .sort({ _id: 1 })
      .end()

    return result.data || []
  }
}

module.exports = User
