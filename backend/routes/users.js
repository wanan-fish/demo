const express = require('express')
const router = express.Router()
const { authMiddleware, adminMiddleware } = require('../middleware/auth')
const { validatePagination } = require('../middleware/validator')
const {
  getUserList,
  getUserDetail,
  updateUserStatus,
  updateUser,
  getUserBorrowStats,
  getUserBorrows
} = require('../controllers/userController')

// 获取用户列表（管理员）
router.get('/', authMiddleware, adminMiddleware, validatePagination, getUserList)

// 获取用户详情（管理员）
router.get('/:id', authMiddleware, adminMiddleware, getUserDetail)

// 更新用户信息（管理员）
router.put('/:id', authMiddleware, adminMiddleware, updateUser)

// 更新用户状态（管理员）
router.put('/:id/status', authMiddleware, adminMiddleware, updateUserStatus)

// 获取用户借阅统计（管理员）
router.get('/:id/borrow-stats', authMiddleware, adminMiddleware, getUserBorrowStats)

// 获取用户借阅记录（管理员）
router.get('/:id/borrows', authMiddleware, adminMiddleware, getUserBorrows)

module.exports = router
