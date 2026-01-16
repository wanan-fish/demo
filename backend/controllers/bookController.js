const Book = require('../models/Book')
const { success, error, paginated } = require('../utils/response')
const { AppError } = require('../config/errors')

/**
 * 获取图书列表
 */
async function getBookList(req, res, next) {
  try {
    const { page, limit } = req.pagination
    const { search, category, sortBy, sortOrder } = req.query
    
    const result = await Book.list({
      keyword: search,
      category,
      page,
      limit,
      sortBy,
      sortOrder
    })
    
    paginated(res, result.list, result.total, page, limit)
  } catch (err) {
    next(err)
  }
}

/**
 * 获取图书详情
 */
async function getBookDetail(req, res, next) {
  try {
    const { id } = req.params
    const book = await Book.findById(id)
    
    if (!book) {
      throw new AppError('BOOK_NOT_FOUND')
    }
    
    success(res, book)
  } catch (err) {
    next(err)
  }
}

/**
 * 创建图书
 */
async function createBook(req, res, next) {
  try {
    const bookData = req.body
    
    // 检查ISBN是否已存在
    if (bookData.isbn) {
      const existingBook = await Book.findByISBN(bookData.isbn)
      if (existingBook) {
        throw new AppError('INVALID_PARAMS', 'ISBN已存在')
      }
    }
    
    const book = await Book.create(bookData)
    
    // 记录操作日志
    await logOperation(req.user.id, 'create_book', book._id, bookData)
    
    success(res, book, '图书创建成功')
  } catch (err) {
    next(err)
  }
}

/**
 * 更新图书
 */
async function updateBook(req, res, next) {
  try {
    const { id } = req.params
    const updateData = req.body
    
    const book = await Book.findById(id)
    if (!book) {
      throw new AppError('BOOK_NOT_FOUND')
    }
    
    // 如果更新ISBN，检查是否与其他图书重复
    if (updateData.isbn && updateData.isbn !== book.isbn) {
      const existingBook = await Book.findByISBN(updateData.isbn)
      if (existingBook) {
        throw new AppError('INVALID_PARAMS', 'ISBN已存在')
      }
    }
    
    const updatedBook = await Book.update(id, updateData)
    
    // 记录操作日志
    await logOperation(req.user.id, 'update_book', id, updateData)
    
    success(res, updatedBook, '图书更新成功')
  } catch (err) {
    next(err)
  }
}

/**
 * 删除图书
 */
async function deleteBook(req, res, next) {
  try {
    const { id } = req.params
    
    const book = await Book.findById(id)
    if (!book) {
      throw new AppError('BOOK_NOT_FOUND')
    }
    
    await Book.delete(id)
    
    // 记录操作日志
    await logOperation(req.user.id, 'delete_book', id, book)
    
    success(res, { success: true }, '图书删除成功')
  } catch (err) {
    if (err.message.includes('未归还')) {
      next(new AppError('INVALID_PARAMS', err.message))
    } else {
      next(err)
    }
  }
}

/**
 * 搜索图书
 */
async function searchBooks(req, res, next) {
  try {
    const { page, limit } = req.pagination
    const { keyword, category } = req.query
    
    const result = await Book.search({
      keyword,
      category,
      page,
      limit
    })
    
    paginated(res, result.list, result.total, page, limit)
  } catch (err) {
    next(err)
  }
}

/**
 * 记录操作日志
 */
async function logOperation(userId, action, targetId, data) {
  try {
    const { collections } = require('../config/database')
    const { logs } = collections
    
    await logs.add({
      userId,
      action,
      targetId,
      data,
      createdAt: new Date()
    })
  } catch (err) {
    console.error('记录操作日志失败:', err)
  }
}

module.exports = {
  getBookList,
  getBookDetail,
  createBook,
  updateBook,
  deleteBook,
  searchBooks
}
