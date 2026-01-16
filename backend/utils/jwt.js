const jwt = require('jsonwebtoken')

/**
 * 生成JWT token
 * @param {Object} payload 载荷数据
 * @param {String} expiresIn 过期时间
 */
function generateToken(payload, expiresIn = process.env.JWT_EXPIRES_IN) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn })
}

/**
 * 验证JWT token
 * @param {String} token Token字符串
 */
function verifyToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET)
  } catch (error) {
    throw error
  }
}

/**
 * 解码JWT token（不验证）
 * @param {String} token Token字符串
 */
function decodeToken(token) {
  return jwt.decode(token)
}

module.exports = {
  generateToken,
  verifyToken,
  decodeToken
}
