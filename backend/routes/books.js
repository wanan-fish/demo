const express = require('express')
const router = express.Router()
const { authMiddleware, adminMiddleware } = require('../middleware/auth')
const { validatePagination } = require('../middleware/validator')
const {
  getBookList,
  getBookDetail,
  createBook,
  updateBook,
  deleteBook,
  searchBooks
} = require('../controllers/bookController')

// 获取图书列表
router.get('/', validatePagination, getBookList)

// 搜索图书
router.get('/search', validatePagination, searchBooks)

// 获取图书详情
router.get('/:id', getBookDetail)

// 添加图书（管理员）
router.post('/', authMiddleware, adminMiddleware, createBook)

// 更新图书（管理员）
router.put('/:id', authMiddleware, adminMiddleware, updateBook)

// 删除图书（管理员）
router.delete('/:id', authMiddleware, adminMiddleware, deleteBook)

module.exports = router
