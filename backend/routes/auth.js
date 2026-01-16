const express = require('express')
const router = express.Router()
const { authMiddleware } = require('../middleware/auth')
const {
  wechatLogin,
  adminLogin,
  getUserInfo,
  getAdminInfo
} = require('../controllers/authController')

// 微信登录
router.post('/wechat-login', wechatLogin)

// 管理员登录
router.post('/admin-login', adminLogin)

// 获取用户信息
router.get('/user-info', authMiddleware, getUserInfo)

// 获取管理员信息
router.get('/admin-info', authMiddleware, getAdminInfo)

module.exports = router
