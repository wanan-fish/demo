<template>
  <div class="dashboard">
    <h1 class="page-title">数据概览</h1>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon books">📚</div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalBooks }}</div>
              <div class="stat-label">图书总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon users">👥</div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalUsers }}</div>
              <div class="stat-label">用户总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon borrows">📖</div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.activeBorrows }}</div>
              <div class="stat-label">当前借阅</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">⏰</div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.pendingBorrows }}</div>
              <div class="stat-label">待审核</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>借阅趋势</span>
              <el-radio-group v-model="borrowTrendPeriod" size="small" @change="loadBorrowTrend">
                <el-radio-button label="week">最近7天</el-radio-button>
                <el-radio-button label="month">最近30天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="borrowTrendChart" class="chart"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>图书分类分布</span>
          </template>
          <div ref="categoryChart" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 数据表格 -->
    <el-row :gutter="20" class="tables-row">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>热门图书 Top 10</span>
          </template>
          <el-table :data="popularBooks" style="width: 100%">
            <el-table-column type="index" label="#" width="50" />
            <el-table-column prop="title" label="书名" />
            <el-table-column prop="author" label="作者" width="120" />
            <el-table-column prop="borrowCount" label="借阅次数" width="100" align="center" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>最新借阅记录</span>
          </template>
          <el-table :data="recentBorrows" style="width: 100%">
            <el-table-column prop="book.title" label="图书" />
            <el-table-column prop="user.nickName" label="用户" width="120" />
            <el-table-column label="状态" width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)" size="small">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.createdAt) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'
import { getOverallStats, getBorrowTrend, getCategoryDistribution, getPopularBooks, getRecentBorrows } from '@/api'

const stats = ref({
  totalBooks: 0,
  totalUsers: 0,
  activeBorrows: 0,
  pendingBorrows: 0
})

const borrowTrendPeriod = ref('week')
const popularBooks = ref([])
const recentBorrows = ref([])

const borrowTrendChart = ref(null)
const categoryChart = ref(null)

let borrowChart = null
let catChart = null

onMounted(() => {
  loadStats()
  loadBorrowTrend()
  loadCategoryDistribution()
  loadPopularBooks()
  loadRecentBorrows()
})

async function loadStats() {
  try {
    const data = await getOverallStats()
    stats.value = data
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

async function loadBorrowTrend() {
  try {
    const days = borrowTrendPeriod.value === 'week' ? 7 : 30
    const data = await getBorrowTrend(days)
    
    // 初始化图表
    if (!borrowChart) {
      borrowChart = echarts.init(borrowTrendChart.value)
    }
    
    const option = {
      tooltip: {
        trigger: 'axis'
      },
      xAxis: {
        type: 'category',
        data: data.map(item => item.date)
      },
      yAxis: {
        type: 'value'
      },
      series: [{
        data: data.map(item => item.count),
        type: 'line',
        smooth: true,
        areaStyle: {
          color: 'rgba(64, 158, 255, 0.2)'
        },
        itemStyle: {
          color: '#409EFF'
        }
      }]
    }
    
    borrowChart.setOption(option)
  } catch (error) {
    console.error('加载借阅趋势失败:', error)
  }
}

async function loadCategoryDistribution() {
  try {
    const data = await getCategoryDistribution()
    
    // 初始化图表
    if (!catChart) {
      catChart = echarts.init(categoryChart.value)
    }
    
    const option = {
      tooltip: {
        trigger: 'item'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [{
        type: 'pie',
        radius: '50%',
        data: data.map(item => ({
          name: item.category || '未分类',
          value: item.count
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }]
    }
    
    catChart.setOption(option)
  } catch (error) {
    console.error('加载分类分布失败:', error)
  }
}

async function loadPopularBooks() {
  try {
    const data = await getPopularBooks(10)
    popularBooks.value = data
  } catch (error) {
    console.error('加载热门图书失败:', error)
  }
}

async function loadRecentBorrows() {
  try {
    const data = await getRecentBorrows(10)
    recentBorrows.value = data
  } catch (error) {
    console.error('加载最新借阅失败:', error)
  }
}

function getStatusType(status) {
  const typeMap = {
    pending: 'warning',
    borrowed: 'primary',
    returned: 'success',
    rejected: 'danger'
  }
  return typeMap[status] || 'info'
}

function getStatusText(status) {
  const textMap = {
    pending: '待审核',
    borrowed: '借阅中',
    returned: '已归还',
    rejected: '已拒绝'
  }
  return textMap[status] || status
}

function formatDate(date) {
  if (!date) return '-'
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
</script>

<style scoped lang="scss">
.dashboard {
  padding: 20px;
}

.page-title {
  margin: 0 0 20px 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  .stat-content {
    display: flex;
    align-items: center;
  }

  .stat-icon {
    width: 60px;
    height: 60px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    margin-right: 20px;

    &.books {
      background-color: #e6f7ff;
    }

    &.users {
      background-color: #f0f9ff;
    }

    &.borrows {
      background-color: #f6ffed;
    }

    &.pending {
      background-color: #fff7e6;
    }
  }

  .stat-info {
    flex: 1;
  }

  .stat-value {
    font-size: 28px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 5px;
  }

  .stat-label {
    font-size: 14px;
    color: #909399;
  }
}

.charts-row,
.tables-row {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart {
  height: 300px;
}
</style>
