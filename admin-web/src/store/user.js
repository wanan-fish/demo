import { defineStore } from 'pinia'
import { login as loginApi, getUserInfo } from '@/api'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('admin_token') || '',
    userInfo: null
  }),
  
  getters: {
    isLoggedIn: (state) => !!state.token
  },
  
  actions: {
    // 登录
    async login(username, password) {
      try {
        const res = await loginApi(username, password)
        this.token = res.token
        this.userInfo = res.adminInfo
        localStorage.setItem('admin_token', res.token)
        return res
      } catch (error) {
        throw error
      }
    },
    
    // 验证token
    async validateToken() {
      try {
        const res = await getUserInfo()
        this.userInfo = res
        return true
      } catch (error) {
        this.logout()
        return false
      }
    },
    
    // 退出登录
    logout() {
      this.token = ''
      this.userInfo = null
      localStorage.removeItem('admin_token')
    }
  }
})
