// 错误码定义
const ERROR_CODES = {
  // 认证错误
  AUTH_FAILED: { code: 401, message: '认证失败' },
  TOKEN_EXPIRED: { code: 401, message: 'Token已过期' },
  TOKEN_INVALID: { code: 401, message: 'Token无效' },
  PERMISSION_DENIED: { code: 403, message: '权限不足' },
  
  // 业务错误
  BOOK_NOT_FOUND: { code: 404, message: '图书不存在' },
  BOOK_NOT_AVAILABLE: { code: 400, message: '图书不可借阅' },
  BORROW_LIMIT_EXCEEDED: { code: 400, message: '超出借阅限制' },
  ALREADY_BORROWED: { code: 400, message: '已借阅该图书' },
  USER_NOT_FOUND: { code: 404, message: '用户不存在' },
  USER_DISABLED: { code: 403, message: '用户已被禁用' },
  INVALID_PARAMS: { code: 400, message: '参数错误' },
  BORROW_NOT_FOUND: { code: 404, message: '借阅记录不存在' },
  
  // 系统错误
  DATABASE_ERROR: { code: 500, message: '数据库错误' },
  INTERNAL_ERROR: { code: 500, message: '内部服务器错误' },
  WECHAT_API_ERROR: { code: 500, message: '微信API调用失败' }
}

// 自定义错误类
class AppError extends Error {
  constructor(errorCode, details = null) {
    const error = ERROR_CODES[errorCode] || ERROR_CODES.INTERNAL_ERROR
    super(error.message)
    this.name = 'AppError'
    this.code = errorCode
    this.status = error.code
    this.details = details
  }
}

module.exports = {
  ERROR_CODES,
  AppError
}
