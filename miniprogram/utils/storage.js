/**
 * 本地存储工具
 */

/**
 * 设置存储
 * @param {String} key 键名
 * @param {Any} value 值
 */
export function setStorage(key, value) {
  try {
    uni.setStorageSync(key, value)
    return true
  } catch (e) {
    console.error('setStorage error:', e)
    return false
  }
}

/**
 * 获取存储
 * @param {String} key 键名
 * @param {Any} defaultValue 默认值
 */
export function getStorage(key, defaultValue = null) {
  try {
    const value = uni.getStorageSync(key)
    return value !== '' ? value : defaultValue
  } catch (e) {
    console.error('getStorage error:', e)
    return defaultValue
  }
}

/**
 * 移除存储
 * @param {String} key 键名
 */
export function removeStorage(key) {
  try {
    uni.removeStorageSync(key)
    return true
  } catch (e) {
    console.error('removeStorage error:', e)
    return false
  }
}

/**
 * 清空存储
 */
export function clearStorage() {
  try {
    uni.clearStorageSync()
    return true
  } catch (e) {
    console.error('clearStorage error:', e)
    return false
  }
}

/**
 * 缓存图书内容（用于离线阅读）
 * @param {String} bookId 图书ID
 * @param {Object} content 图书内容
 */
export function cacheBookContent(bookId, content) {
  const key = `book_content_${bookId}`
  return setStorage(key, content)
}

/**
 * 获取缓存的图书内容
 * @param {String} bookId 图书ID
 */
export function getCachedBookContent(bookId) {
  const key = `book_content_${bookId}`
  return getStorage(key)
}

/**
 * 清除图书缓存
 * @param {String} bookId 图书ID
 */
export function clearBookCache(bookId) {
  const key = `book_content_${bookId}`
  return removeStorage(key)
}

export default {
  setStorage,
  getStorage,
  removeStorage,
  clearStorage,
  cacheBookContent,
  getCachedBookContent,
  clearBookCache
}
