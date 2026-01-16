const User = require('../models/User')
const { success, error, paginated } = require('../utils/response')
const { AppError } = require('../config/errors')

/**
 * 获取用户列表
 */
async function getUserList(req, res, next) {
  try {
    const { page, limit } = req.pagination
    const { search, status } = req.query
    
    const result = await User.list({
      page,
      limit,
      search,
      status
    })
    
    paginated(res, result.list, result.total, page, limit)
  } catch (err) {
    next(err)
  }
}

/**
 * 获取用户详情
 */
async function getUserDetail(req, res, next) {
  try {
    const { id } = req.params
    const user = await User.findById(id)
    
    if (!user) {
      throw new AppError('USER_NOT_FOUND')
    }
    
    success(res, user)
  } catch (err) {
    next(err)
  }
}

/**
 * 更新用户状态
 */
async function updateUserStatus(req, res, next) {
  try {
    const { id } = req.params
    const { status } = req.body
    
    if (!['active', 'disabled'].includes(status)) {
      throw new AppError('INVALID_PARAMS', '状态值无效')
    }
    
    const user = await User.findById(id)
    if (!user) {
      throw new AppError('USER_NOT_FOUND')
    }
    
    const updatedUser = await User.updateStatus(id, status)
    success(res, updatedUser, '状态更新成功')
  } catch (err) {
    next(err)
  }
}

/**
 * 更新用户信息
 */
async function updateUser(req, res, next) {
  try {
    const { id } = req.params
    const updateData = req.body
    
    // 验证数据
    const validation = User.validate(updateData)
    if (!validation.valid) {
      throw new AppError('INVALID_PARAMS', validation.errors.join(', '))
    }
    
    const user = await User.findById(id)
    if (!user) {
      throw new AppError('USER_NOT_FOUND')
    }
    
    const updatedUser = await User.update(id, updateData)
    success(res, updatedUser, '用户信息更新成功')
  } catch (err) {
    next(err)
  }
}

/**
 * 获取用户借阅统计
 */
async function getUserBorrowStats(req, res, next) {
  try {
    const { id } = req.params
    
    const user = await User.findById(id)
    if (!user) {
      throw new AppError('USER_NOT_FOUND')
    }
    
    const { collections } = require('../config/database')
    const { borrows } = collections
    
    // 统计借阅数据
    const totalBorrowsResult = await borrows.where({ userId: id }).count()
    const activeBorrowsResult = await borrows.where({ 
      userId: id, 
      status: 'borrowed' 
    }).count()
    const returnedBorrowsResult = await borrows.where({ 
      userId: id, 
      status: 'returned' 
    }).count()
    
    const stats = {
      user,
      totalBorrows: totalBorrowsResult.total,
      activeBorrows: activeBorrowsResult.total,
      returnedBorrows: returnedBorrowsResult.total,
      borrowLimit: user.borrowLimit,
      availableBorrows: user.borrowLimit - activeBorrowsResult.total
    }
    
    success(res, stats)
  } catch (err) {
    next(err)
  }
}

/**
 * 获取用户借阅记录
 */
async function getUserBorrows(req, res, next) {
  try {
    const { id } = req.params
    const { page = 1, limit = 10, status } = req.query
    
    const user = await User.findById(id)
    if (!user) {
      throw new AppError('USER_NOT_FOUND')
    }
    
    const Borrow = require('../models/Borrow')
    const query = { userId: id }
    if (status) {
      query.status = status
    }
    
    const result = await Borrow.list({
      page: parseInt(page),
      limit: parseInt(limit),
      ...query
    })
    
    paginated(res, result.borrows, result.total, parseInt(page), parseInt(limit))
  } catch (err) {
    next(err)
  }
}

module.exports = {
  getUserList,
  getUserDetail,
  updateUserStatus,
  updateUser,
  getUserBorrowStats,
  getUserBorrows
}
