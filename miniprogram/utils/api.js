import { request } from './request'

/**
 * 用户认证相关API
 */

// 微信登录
export function wechatLogin(code) {
  return request('/auth/wechat-login', 'POST', { code })
}

/**
 * 图书相关API
 */

// 搜索图书
export function searchBooks(params) {
  return request('/books/search', 'GET', params)
}

// 获取图书详情
export function getBookDetail(bookId) {
  return request(`/books/${bookId}`, 'GET')
}

// 获取图书列表
export function getBookList(params) {
  return request('/books', 'GET', params)
}

/**
 * 借阅相关API
 */

// 借阅图书
export function borrowBook(bookId) {
  return request('/borrows', 'POST', { bookId })
}

// 归还图书
export function returnBook(borrowId) {
  return request(`/borrows/${borrowId}/return`, 'PUT')
}

// 获取用户借阅记录
export function getUserBorrows(userId, params = {}) {
  return request(`/borrows/user/${userId}`, 'GET', params)
}

// 获取借阅详情
export function getBorrowDetail(borrowId) {
  return request(`/borrows/${borrowId}`, 'GET')
}

/**
 * 阅读进度相关API
 */

// 保存阅读进度
export function saveReadingProgress(data) {
  return request('/reading-progress', 'POST', data)
}

// 获取阅读进度
export function getReadingProgress(userId, bookId) {
  return request(`/reading-progress/${userId}/${bookId}`, 'GET')
}

// 获取用户所有阅读进度
export function getUserReadingProgress(userId, params = {}) {
  return request(`/reading-progress/user/${userId}`, 'GET', params)
}

/**
 * 推荐相关API
 */

// 获取个性化推荐
export function getRecommendations(userId, limit = 10) {
  return request(`/recommendations/personalized/${userId}`, 'GET', { limit })
}

// 获取热门图书推荐
export function getPopularBooks(limit = 10) {
  return request('/recommendations/popular', 'GET', { limit })
}

// 获取相似图书推荐
export function getSimilarBooks(bookId, limit = 10) {
  return request(`/recommendations/similar/${bookId}`, 'GET', { limit })
}

/**
 * 智能对话相关API
 */

// 发送消息
export function sendChatMessage(data) {
  return request('/chat', 'POST', data)
}

// 获取对话历史
export function getChatHistory(userId, limit = 20) {
  return request(`/chat/history/${userId}`, 'GET', { limit })
}

/**
 * 用户统计相关API
 */

// 获取用户统计数据
export function getUserStats(userId) {
  return request(`/users/${userId}/stats`, 'GET')
}

export default {
  // 认证
  wechatLogin,
  
  // 图书
  searchBooks,
  getBookDetail,
  getBookList,
  
  // 借阅
  borrowBook,
  returnBook,
  getUserBorrows,
  getBorrowDetail,
  
  // 阅读进度
  saveReadingProgress,
  getReadingProgress,
  getUserReadingProgress,
  
  // 推荐
  getRecommendations,
  getPopularBooks,
  getSimilarBooks,
  
  // 对话
  sendChatMessage,
  getChatHistory,
  
  // 统计
  getUserStats
}
