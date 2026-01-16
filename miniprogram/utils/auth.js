/**
 * 微信登录
 */
export function wechatLogin() {
  return new Promise((resolve, reject) => {
    uni.login({
      provider: 'weixin',
      success: (loginRes) => {
        resolve(loginRes.code)
      },
      fail: (err) => {
        reject(err)
      }
    })
  })
}

/**
 * 获取用户信息
 */
export function getUserProfile() {
  return new Promise((resolve, reject) => {
    uni.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        resolve(res.userInfo)
      },
      fail: (err) => {
        reject(err)
      }
    })
  })
}

/**
 * 检查登录状态
 */
export function checkLoginStatus() {
  const token = uni.getStorageSync('token')
  return !!token
}

/**
 * 退出登录
 */
export function logout() {
  uni.removeStorageSync('token')
  uni.removeStorageSync('userInfo')
  uni.reLaunch({
    url: '/pages/index/index'
  })
}

export default {
  wechatLogin,
  getUserProfile,
  checkLoginStatus,
  logout
}
