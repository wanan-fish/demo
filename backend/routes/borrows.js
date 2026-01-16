const express = require('express')
const router = express.Router()
const { authMiddleware, adminMiddleware } = require('../middleware/auth')
const { validatePagination } = require('../middleware/validator')
const {
  createBorrow,
  approveBorrow,
  returnBook,
  getUserBorrows,
  getMyBorrows,
  getPendingBorrows,
  getAllBorrows,
  getBorrowDetail,
  batchApproveBorrows
} = require('../controllers/borrowController')

// 借阅图书
router.post('/', authMiddleware, createBorrow)

// 归还图书
router.put('/:id/return', authMiddleware, returnBook)

// 获取当前用户借阅记录
router.get('/my', authMiddleware, validatePagination, getMyBorrows)

// 获取用户借阅记录
router.get('/user/:userId', authMiddleware, validatePagination, getUserBorrows)

// 获取借阅详情
router.get('/:id', authMiddleware, getBorrowDetail)

// 获取所有借阅记录（管理员）
router.get('/', authMiddleware, adminMiddleware, validatePagination, getAllBorrows)

// 获取待审核借阅列表（管理员）
router.get('/pending/list', authMiddleware, adminMiddleware, validatePagination, getPendingBorrows)

// 审核借阅申请（管理员）
router.put('/:id/approve', authMiddleware, adminMiddleware, approveBorrow)

// 批量审核借阅申请（管理员）
router.post('/batch-approve', authMiddleware, adminMiddleware, batchApproveBorrows)

module.exports = router
