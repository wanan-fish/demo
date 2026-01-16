const Borrow = require('../models/Borrow')
const User = require('../models/User')
const Book = require('../models/Book')
const { success, error, paginated } = require('../utils/response')
const { AppError } = require('../config/errors')

/**
 * 创建借阅申请
 */
async function createBorrow(req, res, next) {
  try {
    const { bookId } = req.body
    const userId = req.user.id
    
    // 检查用户是否可以借阅
    const userCheck = await User.canBorrow(userId)
    if (!userCheck.canBorrow) {
      throw new AppError('BORROW_LIMIT_EXCEEDED', userCheck.reason)
    }
    
    // 检查图书是否可借
    const bookCheck = await Book.isAvailable(bookId)
    if (!bookCheck.available) {
      throw new AppError('BOOK_NOT_AVAILABLE', bookCheck.reason)
    }
    
    // 检查是否已借阅该图书
    const hasActive = await Borrow.hasActiveBorrow(userId, bookId)
    if (hasActive) {
      throw new AppError('ALREADY_BORROWED')
    }
    
    // 创建借阅记录
    const borrow = await Borrow.create({ userId, bookId })
    
    success(res, borrow, '借阅申请已提交，等待审核')
  } catch (err) {
    next(err)
  }
}

/**
 * 审核借阅申请
 */
async function approveBorrow(req, res, next) {
  try {
    const { id } = req.params
    const { approved, reason } = req.body
    const adminId = req.user.id
    
    if (typeof approved !== 'boolean') {
      throw new AppError('INVALID_PARAMS', '审核结果必须是布尔值')
    }
    
    const borrow = await Borrow.approve(id, approved, adminId, reason)
    
    const message = approved ? '借阅申请已批准' : '借阅申请已拒绝'
    success(res, borrow, message)
  } catch (err) {
    if (err.message.includes('不存在') || err.message.includes('已处理')) {
      next(new AppError('BORROW_NOT_FOUND', err.message))
    } else {
      next(err)
    }
  }
}

/**
 * 归还图书
 */
async function returnBook(req, res, next) {
  try {
    const { id } = req.params
    
    const borrow = await Borrow.returnBook(id)
    
    success(res, borrow, '图书归还成功')
  } catch (err) {
    if (err.message.includes('不存在') || err.message.includes('未处于借阅状态')) {
      next(new AppError('BORROW_NOT_FOUND', err.message))
    } else {
      next(err)
    }
  }
}

/**
 * 获取用户借阅记录
 */
async function getUserBorrows(req, res, next) {
  try {
    const { userId } = req.params
    const { page, limit } = req.pagination
    const { status, startDate, endDate } = req.query
    
    const result = await Borrow.getUserBorrows(userId, {
      status,
      page,
      limit,
      startDate,
      endDate
    })
    
    paginated(res, result.list, result.total, page, limit)
  } catch (err) {
    next(err)
  }
}

/**
 * 获取当前用户借阅记录
 */
async function getMyBorrows(req, res, next) {
  try {
    const userId = req.user.id
    const { page, limit } = req.pagination
    const { status, startDate, endDate } = req.query
    
    const result = await Borrow.getUserBorrows(userId, {
      status,
      page,
      limit,
      startDate,
      endDate
    })
    
    paginated(res, result.list, result.total, page, limit)
  } catch (err) {
    next(err)
  }
}

/**
 * 获取待审核借阅列表
 */
async function getPendingBorrows(req, res, next) {
  try {
    const { page, limit } = req.pagination
    
    const result = await Borrow.getPendingBorrows({ page, limit })
    
    paginated(res, result.list, result.total, page, limit)
  } catch (err) {
    next(err)
  }
}

/**
 * 获取所有借阅记录
 */
async function getAllBorrows(req, res, next) {
  try {
    const { page, limit } = req.pagination
    const { status, userId, bookId } = req.query
    
    const result = await Borrow.list({
      status,
      userId,
      bookId,
      page,
      limit
    })
    
    paginated(res, result.list, result.total, page, limit)
  } catch (err) {
    next(err)
  }
}

/**
 * 获取借阅详情
 */
async function getBorrowDetail(req, res, next) {
  try {
    const { id } = req.params
    
    const borrow = await Borrow.findById(id)
    if (!borrow) {
      throw new AppError('BORROW_NOT_FOUND')
    }
    
    // 关联详细信息
    const [borrowWithDetails] = await Borrow.populateDetails([borrow])
    
    success(res, borrowWithDetails)
  } catch (err) {
    next(err)
  }
}

/**
 * 批量审核借阅申请
 */
async function batchApproveBorrows(req, res, next) {
  try {
    const { borrowIds, approved, reason } = req.body
    const adminId = req.user.id
    
    if (!Array.isArray(borrowIds) || borrowIds.length === 0) {
      throw new AppError('INVALID_PARAMS', '借阅记录ID列表不能为空')
    }
    
    if (typeof approved !== 'boolean') {
      throw new AppError('INVALID_PARAMS', '审核结果必须是布尔值')
    }
    
    const results = []
    const errors = []
    
    for (const borrowId of borrowIds) {
      try {
        const borrow = await Borrow.approve(borrowId, approved, adminId, reason)
        results.push(borrow)
      } catch (err) {
        errors.push({ borrowId, error: err.message })
      }
    }
    
    success(res, {
      success: results,
      failed: errors,
      total: borrowIds.length,
      successCount: results.length,
      failedCount: errors.length
    }, '批量审核完成')
  } catch (err) {
    next(err)
  }
}

module.exports = {
  createBorrow,
  approveBorrow,
  returnBook,
  getUserBorrows,
  getMyBorrows,
  getPendingBorrows,
  getAllBorrows,
  getBorrowDetail,
  batchApproveBorrows
}
