const jwt = require('jsonwebtoken')
const { AppError } = require('../config/errors')

/**
 * JWT认证中间件
 */
function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('AUTH_FAILED')
    }
    
    const token = authHeader.substring(7)
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    
    req.user = decoded
    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      next(new AppError('TOKEN_EXPIRED'))
    } else if (error.name === 'JsonWebTokenError') {
      next(new AppError('TOKEN_INVALID'))
    } else {
      next(error)
    }
  }
}

/**
 * 管理员权限中间件
 */
function adminMiddleware(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('PERMISSION_DENIED'))
  }
  next()
}

module.exports = {
  authMiddleware,
  adminMiddleware
}
