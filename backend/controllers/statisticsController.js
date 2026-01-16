const User = require('../models/User')
const Book = require('../models/Book')
const Borrow = require('../models/Borrow')
const ReadingProgress = require('../models/ReadingProgress')

/**
 * 统计控制器
 * 实现数据统计和报表功能
 */
class StatisticsController {
  /**
   * 获取总体统计数据
   */
  async getOverallStatistics(req, res, next) {
    try {
      // 获取各项统计数据
      const [
        totalUsers,
        totalBooks,
        totalBorrows,
        activeBorrows,
        pendingBorrows
      ] = await Promise.all([
        User.count(),
        Book.count(),
        Borrow.count(),
        Borrow.countByStatus('borrowed'),
        Borrow.countByStatus('pending')
      ])

      // 获取活跃用户数（最近30天有借阅记录）
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      const activeUsers = await Borrow.countActiveUsers(thirtyDaysAgo)

      // 获取图书利用率
      const availableBooks = await Book.countAvailable()
      const bookUtilization = totalBooks > 0 
        ? ((totalBooks - availableBooks) / totalBooks * 100).toFixed(2)
        : 0

      res.json({
        success: true,
        code: 200,
        message: '获取统计数据成功',
        data: {
          totalUsers,
          totalBooks,
          totalBorrows,
          activeBorrows,
          pendingBorrows,
          activeUsers,
          availableBooks,
          bookUtilization: parseFloat(bookUtilization)
        },
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * 获取借阅统计
   */
  async getBorrowStatistics(req, res, next) {
    try {
      const { startDate, endDate, groupBy = 'day' } = req.query

      const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      const end = endDate ? new Date(endDate) : new Date()

      // 获取时间段内的借阅统计
      const borrowStats = await Borrow.getStatsByDateRange(start, end, groupBy)

      // 获取状态分布
      const statusDistribution = await Borrow.getStatusDistribution(start, end)

      // 获取热门图书
      const popularBooks = await Borrow.getPopularBooks(10, start, end)

      res.json({
        success: true,
        code: 200,
        message: '获取借阅统计成功',
        data: {
          borrowStats,
          statusDistribution,
          popularBooks,
          dateRange: {
            start: start.toISOString(),
            end: end.toISOString()
          }
        },
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * 获取用户统计
   */
  async getUserStatistics(req, res, next) {
    try {
      const { startDate, endDate } = req.query

      const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      const end = endDate ? new Date(endDate) : new Date()

      // 获取用户增长统计
      const userGrowth = await User.getGrowthStats(start, end)

      // 获取用户活跃度统计
      const userActivity = await Borrow.getUserActivityStats(start, end)

      // 获取最活跃用户
      const topUsers = await Borrow.getTopUsers(10, start, end)

      res.json({
        success: true,
        code: 200,
        message: '获取用户统计成功',
        data: {
          userGrowth,
          userActivity,
          topUsers,
          dateRange: {
            start: start.toISOString(),
            end: end.toISOString()
          }
        },
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * 获取图书统计
   */
  async getBookStatistics(req, res, next) {
    try {
      // 获取分类分布
      const categoryDistribution = await Book.getCategoryDistribution()

      // 获取库存统计
      const inventoryStats = await Book.getInventoryStats()

      // 获取最受欢迎的图书
      const popularBooks = await Book.getPopular(10)

      res.json({
        success: true,
        code: 200,
        message: '获取图书统计成功',
        data: {
          categoryDistribution,
          inventoryStats,
          popularBooks
        },
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * 导出报表
   */
  async exportReport(req, res, next) {
    try {
      const { type, format = 'json', startDate, endDate } = req.query

      const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      const end = endDate ? new Date(endDate) : new Date()

      let reportData = {}

      switch (type) {
        case 'borrow':
          reportData = await this.generateBorrowReport(start, end)
          break
        case 'user':
          reportData = await this.generateUserReport(start, end)
          break
        case 'book':
          reportData = await this.generateBookReport()
          break
        case 'overall':
        default:
          reportData = await this.generateOverallReport(start, end)
      }

      // 根据格式返回数据
      if (format === 'csv') {
        // TODO: 实现CSV导出
        res.setHeader('Content-Type', 'text/csv')
        res.setHeader('Content-Disposition', `attachment; filename=report_${type}_${Date.now()}.csv`)
        res.send(this.convertToCSV(reportData))
      } else {
        // JSON格式
        res.json({
          success: true,
          code: 200,
          message: '导出报表成功',
          data: reportData,
          timestamp: new Date().toISOString()
        })
      }
    } catch (error) {
      next(error)
    }
  }

  /**
   * 生成借阅报表
   */
  async generateBorrowReport(startDate, endDate) {
    const [borrowStats, statusDistribution, popularBooks] = await Promise.all([
      Borrow.getStatsByDateRange(startDate, endDate, 'day'),
      Borrow.getStatusDistribution(startDate, endDate),
      Borrow.getPopularBooks(20, startDate, endDate)
    ])

    return {
      type: 'borrow',
      dateRange: { start: startDate, end: endDate },
      borrowStats,
      statusDistribution,
      popularBooks,
      generatedAt: new Date().toISOString()
    }
  }

  /**
   * 生成用户报表
   */
  async generateUserReport(startDate, endDate) {
    const [userGrowth, userActivity, topUsers] = await Promise.all([
      User.getGrowthStats(startDate, endDate),
      Borrow.getUserActivityStats(startDate, endDate),
      Borrow.getTopUsers(20, startDate, endDate)
    ])

    return {
      type: 'user',
      dateRange: { start: startDate, end: endDate },
      userGrowth,
      userActivity,
      topUsers,
      generatedAt: new Date().toISOString()
    }
  }

  /**
   * 生成图书报表
   */
  async generateBookReport() {
    const [categoryDistribution, inventoryStats, popularBooks] = await Promise.all([
      Book.getCategoryDistribution(),
      Book.getInventoryStats(),
      Book.getPopular(20)
    ])

    return {
      type: 'book',
      categoryDistribution,
      inventoryStats,
      popularBooks,
      generatedAt: new Date().toISOString()
    }
  }

  /**
   * 生成综合报表
   */
  async generateOverallReport(startDate, endDate) {
    const [overallStats, borrowReport, userReport, bookReport] = await Promise.all([
      this.getOverallStatsData(),
      this.generateBorrowReport(startDate, endDate),
      this.generateUserReport(startDate, endDate),
      this.generateBookReport()
    ])

    return {
      type: 'overall',
      dateRange: { start: startDate, end: endDate },
      overallStats,
      borrowReport,
      userReport,
      bookReport,
      generatedAt: new Date().toISOString()
    }
  }

  /**
   * 获取总体统计数据（内部方法）
   */
  async getOverallStatsData() {
    const [totalUsers, totalBooks, totalBorrows, activeBorrows] = await Promise.all([
      User.count(),
      Book.count(),
      Borrow.count(),
      Borrow.countByStatus('borrowed')
    ])

    return { totalUsers, totalBooks, totalBorrows, activeBorrows }
  }

  /**
   * 转换为CSV格式
   */
  convertToCSV(data) {
    // 简单的CSV转换实现
    // TODO: 实现更完善的CSV转换
    return JSON.stringify(data)
  }

  /**
   * 获取概览统计（带增长率）
   */
  async getOverview(req, res, next) {
    try {
      const { startDate, endDate } = req.query
      const end = endDate ? new Date(endDate) : new Date()
      const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000)
      
      // 计算上一个周期
      const periodLength = end.getTime() - start.getTime()
      const prevStart = new Date(start.getTime() - periodLength)
      const prevEnd = start

      // 当前周期数据
      const [totalUsers, totalBooks, totalBorrows, availableBooks, currentBorrows] = await Promise.all([
        User.count(),
        Book.count(),
        Borrow.count({ createdAt: { $gte: start, $lte: end } }),
        Book.countAvailable(),
        Borrow.countByStatus('borrowed')
      ])

      // 上一周期数据
      const [prevBorrows, prevUsers] = await Promise.all([
        Borrow.count({ createdAt: { $gte: prevStart, $lte: prevEnd } }),
        User.count({ createdAt: { $lte: prevEnd } })
      ])

      // 计算增长率
      const borrowGrowth = prevBorrows > 0 ? ((totalBorrows - prevBorrows) / prevBorrows * 100).toFixed(2) : 0
      const userGrowth = prevUsers > 0 ? ((totalUsers - prevUsers) / prevUsers * 100).toFixed(2) : 0
      const utilizationRate = totalBooks > 0 ? ((currentBorrows / totalBooks) * 100).toFixed(2) : 0

      res.json({
        success: true,
        code: 200,
        message: '获取概览统计成功',
        data: {
          totalUsers,
          totalBooks,
          totalBorrows,
          availableBooks,
          currentBorrows,
          utilizationRate: parseFloat(utilizationRate),
          userGrowth: parseFloat(userGrowth),
          borrowGrowth: parseFloat(borrowGrowth)
        },
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * 获取借阅趋势
   */
  async getBorrowTrend(req, res, next) {
    try {
      const { startDate, endDate, period = 'day' } = req.query
      const end = endDate ? new Date(endDate) : new Date()
      const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000)

      const trendData = await Borrow.getStatsByDateRange(start, end, period)

      res.json({
        success: true,
        code: 200,
        message: '获取借阅趋势成功',
        data: trendData,
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * 获取用户活跃度
   */
  async getUserActivity(req, res, next) {
    try {
      const { startDate, endDate } = req.query
      const end = endDate ? new Date(endDate) : new Date()
      const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000)

      const activityData = await Borrow.getUserActivityStats(start, end)

      res.json({
        success: true,
        code: 200,
        message: '获取用户活跃度成功',
        data: activityData,
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * 获取图书分类分布
   */
  async getCategoryDistribution(req, res, next) {
    try {
      const distribution = await Book.getCategoryDistribution()

      res.json({
        success: true,
        code: 200,
        message: '获取分类分布成功',
        data: distribution,
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * 获取热门图书
   */
  async getHotBooks(req, res, next) {
    try {
      const { limit = 10 } = req.query
      const hotBooks = await Book.getPopular(parseInt(limit))

      res.json({
        success: true,
        code: 200,
        message: '获取热门图书成功',
        data: hotBooks,
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * 获取活跃用户
   */
  async getActiveUsers(req, res, next) {
    try {
      const { limit = 10, startDate, endDate } = req.query
      const end = endDate ? new Date(endDate) : new Date()
      const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000)

      const activeUsers = await Borrow.getTopUsers(parseInt(limit), start, end)

      res.json({
        success: true,
        code: 200,
        message: '获取活跃用户成功',
        data: activeUsers,
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = new StatisticsController()
