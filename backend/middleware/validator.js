const { AppError } = require('../config/errors')

/**
 * 参数验证中间件
 */
function validateParams(schema) {
  return (req, res, next) => {
    const { error } = schema.validate(req.body)
    
    if (error) {
      return next(new AppError('INVALID_PARAMS', error.details))
    }
    
    next()
  }
}

/**
 * 分页参数验证
 */
function validatePagination(req, res, next) {
  const page = parseInt(req.query.page) || 1
  const limit = parseInt(req.query.limit) || 10
  
  if (page < 1 || limit < 1 || limit > 100) {
    return next(new AppError('INVALID_PARAMS', '分页参数错误'))
  }
  
  req.pagination = {
    page,
    limit,
    skip: (page - 1) * limit
  }
  
  next()
}

module.exports = {
  validateParams,
  validatePagination
}
