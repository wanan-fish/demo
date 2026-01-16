import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

// 创建axios实例
const service = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    const token = localStorage.getItem('admin_token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  error => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data
    
    if (res.success) {
      return res.data
    } else {
      ElMessage.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    }
  },
  error => {
    console.error('响应错误:', error)
    
    if (error.response) {
      const { status, data } = error.response
      
      if (status === 401) {
        ElMessage.error('登录已过期，请重新登录')
        localStorage.removeItem('admin_token')
        router.push('/login')
      } else {
        ElMessage.error(data.message || '网络错误')
      }
    } else {
      ElMessage.error('网络连接失败')
    }
    
    return Promise.reject(error)
  }
)

// 认证相关
export const login = (username, password) => 
  service.post('/auth/admin-login', { username, password })

export const getUserInfo = () => 
  service.get('/auth/admin-info')

// 图书相关
export const getBookList = (params) => 
  service.get('/books', { params })

export const getBookDetail = (id) => 
  service.get(`/books/${id}`)

export const createBook = (data) => 
  service.post('/books', data)

export const updateBook = (id, data) => 
  service.put(`/books/${id}`, data)

export const deleteBook = (id) => 
  service.delete(`/books/${id}`)

// 用户相关
export const getUsers = (params) => 
  service.get('/users', { params })

export const getUserList = (params) => 
  service.get('/users', { params })

export const getUserDetail = (id) => 
  service.get(`/users/${id}`)

export const getUserBorrowStats = (id) => 
  service.get(`/users/${id}/borrow-stats`)

export const getUserBorrows = (id, params) => 
  service.get(`/users/${id}/borrows`, { params })

export const updateUserStatus = (id, data) => 
  service.put(`/users/${id}/status`, data)

// 借阅相关
export const getBorrowList = (params) => 
  service.get('/borrows', { params })

export const getPendingBorrows = () => 
  service.get('/borrows/pending')

export const approveBorrow = (id, approved, reason) => 
  service.put(`/borrows/${id}/approve`, { approved, reason })

// 统计相关
export const getStatistics = (params) => 
  service.get('/statistics', { params })

export const getStatisticsOverview = (params) => 
  service.get('/statistics/overview', { params })

export const getOverallStats = () => 
  service.get('/statistics/overall')

export const getBorrowTrend = (params) => 
  service.get('/statistics/borrows/trend', { params })

export const getUserActivity = (params) => 
  service.get('/statistics/users/activity', { params })

export const getCategoryDistribution = () => 
  service.get('/statistics/books/categories')

export const getHotBooks = (params) => 
  service.get('/statistics/books/hot', { params })

export const getActiveUsers = (params) => 
  service.get('/statistics/users/active', { params })

export const getPopularBooks = (limit = 10) => 
  service.get('/borrows/popular', { params: { limit } })

export const getRecentBorrows = (limit = 10) => 
  service.get('/borrows', { params: { limit, sort: 'createdAt', order: 'desc' } })

export const getBorrowStats = () => 
  service.get('/statistics/borrows/stats')

export const rejectBorrow = (id, reason) => 
  service.put(`/borrows/${id}/approve`, { approved: false, reason })

export const exportReport = (params) => 
  service.get('/statistics/export', { params, responseType: 'blob' })

export const exportStatistics = (params) => 
  service.get('/statistics/export', { params, responseType: 'blob' })

export default service
