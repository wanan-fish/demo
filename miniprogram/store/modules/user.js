import { login, getUserInfo } from '@/utils/api'

const state = {
  token: uni.getStorageSync('token') || '',
  userInfo: uni.getStorageSync('userInfo') || null
}

const mutations = {
  SET_TOKEN(state, token) {
    state.token = token
    uni.setStorageSync('token', token)
  },
  SET_USER_INFO(state, userInfo) {
    state.userInfo = userInfo
    uni.setStorageSync('userInfo', userInfo)
  },
  CLEAR_USER(state) {
    state.token = ''
    state.userInfo = null
    uni.removeStorageSync('token')
    uni.removeStorageSync('userInfo')
  }
}

const actions = {
  // 微信登录
  async wechatLogin({ commit }, code) {
    try {
      const res = await login(code)
      commit('SET_TOKEN', res.token)
      commit('SET_USER_INFO', res.userInfo)
      return res
    } catch (error) {
      throw error
    }
  },
  
  // 验证token
  async validateToken({ commit, state }) {
    try {
      const res = await getUserInfo()
      commit('SET_USER_INFO', res.userInfo)
      return true
    } catch (error) {
      commit('CLEAR_USER')
      return false
    }
  },
  
  // 退出登录
  logout({ commit }) {
    commit('CLEAR_USER')
  }
}

const getters = {
  isLoggedIn: state => !!state.token,
  userInfo: state => state.userInfo
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}
