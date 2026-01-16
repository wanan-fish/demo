const axios = require('axios')
const User = require('../models/User')
const { generateToken } = require('../utils/jwt')
const { success, error } = require('../utils/response')
const { AppError } = require('../config/errors')
const bcrypt = require('bcryptjs')

/**
 * 微信小程序登录
 */
async function wechatLogin(req, res, next) {
  try {
    const { code, userInfo } = req.body
    
    if (!code) {
      throw new AppError('INVALID_PARAMS', '登录code不能为空')
    }
    
    // 调用微信API获取openId和sessionKey
    const wxResponse = await getWechatOpenId(code)
    
    if (!wxResponse.openid) {
      throw new AppError('WECHAT_API_ERROR', '微信登录失败')
    }
    
    const openId = wxResponse.openid
    
    // 查找或创建用户
    let user = await User.findByOpenId(openId)
    
    if (!user) {
      // 创建新用户
      user = await User.create({
        openId,
        nickName: userInfo?.nickName || '微信用户',
        avatarUrl: userInfo?.avatarUrl || '',
        phone: ''
      })
    } else {
      // 更新用户信息
      if (userInfo) {
        user = await User.update(user._id, {
          nickName: userInfo.nickName,
          avatarUrl: userInfo.avatarUrl
        })
      }
    }
    
    // 检查用户状态
    if (user.status === 'disabled') {
      throw new AppError('USER_DISABLED')
    }
    
    // 生成JWT token
    const token = generateToken({
      id: user._id,
      openId: user.openId,
      role: 'user'
    })
    
    success(res, {
      token,
      userInfo: {
        _id: user._id,
        nickName: user.nickName,
        avatarUrl: user.avatarUrl,
        borrowLimit: user.borrowLimit,
        status: user.status
      }
    }, '登录成功')
  } catch (err) {
    next(err)
  }
}

/**
 * 调用微信API获取openId
 */
async function getWechatOpenId(code) {
  try {
    const appId = process.env.WECHAT_APPID
    const secret = process.env.WECHAT_SECRET
    
    const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${appId}&secret=${secret}&js_code=${code}&grant_type=authorization_code`
    
    const response = await axios.get(url)
    return response.data
  } catch (err) {
    console.error('微信API调用失败:', err)
    throw new AppError('WECHAT_API_ERROR')
  }
}

/**
 * 管理员登录
 */
async function adminLogin(req, res, next) {
  try {
    const { username, password } = req.body
    
    if (!username || !password) {
      throw new AppError('INVALID_PARAMS', '用户名和密码不能为空')
    }
    
    // 查找管理员（这里简化处理，实际应该有单独的Admin表）
    // 临时使用硬编码的管理员账号
    const adminAccounts = [
      {
        _id: 'admin-001',
        username: 'admin',
        password: await bcrypt.hash('admin123', 10), // admin123
        name: '系统管理员',
        role: 'super_admin'
      }
    ]
    
    const admin = adminAccounts.find(a => a.username === username)
    
    if (!admin) {
      throw new AppError('AUTH_FAILED', '用户名或密码错误')
    }
    
    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, admin.password)
    
    if (!isPasswordValid) {
      throw new AppError('AUTH_FAILED', '用户名或密码错误')
    }
    
    // 生成JWT token
    const token = generateToken({
      id: admin._id,
      username: admin.username,
      role: admin.role
    })
    
    success(res, {
      token,
      adminInfo: {
        _id: admin._id,
        username: admin.username,
        name: admin.name,
        role: admin.role
      }
    }, '登录成功')
  } catch (err) {
    next(err)
  }
}

/**
 * 获取当前用户信息
 */
async function getUserInfo(req, res, next) {
  try {
    const userId = req.user.id
    
    const user = await User.findById(userId)
    
    if (!user) {
      throw new AppError('USER_NOT_FOUND')
    }
    
    success(res, {
      _id: user._id,
      nickName: user.nickName,
      avatarUrl: user.avatarUrl,
      phone: user.phone,
      borrowLimit: user.borrowLimit,
      status: user.status
    })
  } catch (err) {
    next(err)
  }
}

/**
 * 获取管理员信息
 */
async function getAdminInfo(req, res, next) {
  try {
    const adminId = req.user.id
    
    // 临时返回管理员信息
    success(res, {
      _id: adminId,
      username: req.user.username,
      name: '系统管理员',
      role: req.user.role
    })
  } catch (err) {
    next(err)
  }
}

module.exports = {
  wechatLogin,
  adminLogin,
  getUserInfo,
  getAdminInfo
}
