/**
 * 成功响应
 * @param {Object} res Express响应对象
 * @param {Any} data 响应数据
 * @param {String} message 响应消息
 */
function success(res, data = null, message = '操作成功') {
  res.json({
    success: true,
    code: 200,
    message,
    data,
    timestamp: new Date().toISOString()
  })
}

/**
 * 失败响应
 * @param {Object} res Express响应对象
 * @param {Number} code 错误码
 * @param {String} message 错误消息
 * @param {Any} data 额外数据
 */
function error(res, code = 500, message = '操作失败', data = null) {
  res.status(code).json({
    success: false,
    code,
    message,
    data,
    timestamp: new Date().toISOString()
  })
}

/**
 * 分页响应
 * @param {Object} res Express响应对象
 * @param {Array} list 数据列表
 * @param {Number} total 总数
 * @param {Number} page 当前页
 * @param {Number} limit 每页数量
 */
function paginated(res, list, total, page, limit) {
  res.json({
    success: true,
    code: 200,
    message: '查询成功',
    data: {
      list,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    },
    timestamp: new Date().toISOString()
  })
}

module.exports = {
  success,
  error,
  paginated
}
