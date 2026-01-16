<template>
  <div class="statistics-container">
    <!-- 时间筛选 -->
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handleDateChange"
          />
        </el-form-item>
        <el-form-item label="统计维度">
          <el-select v-model="filterForm.period" @change="fetchStatistics">
            <el-option label="按天" value="day" />
            <el-option label="按周" value="week" />
            <el-option label="按月" value="month" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="fetchStatistics">查询</el-button>
          <el-button :icon="Download" @click="handleExport">导出报表</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 概览统计 -->
    <el-row :gutter="20" class="overview-row">
      <el-col :span="6">
        <el-card>
          <el-statistic title="总用户数" :value="overview.totalUsers">
            <template #suffix>人</template>
          </el-statistic>
          <div class="stat-footer">
            <span :class="overview.userGrowth >= 0 ? 'growth-up' : 'growth-down'">
              {{ overview.userGrowth >= 0 ? '↑' : '↓' }} {{ Math.abs(overview.userGrowth) }}%
            </span>
            <span class="stat-label">较上期</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <el-statistic title="总图书数" :value="overview.totalBooks">
            <template #suffix>本</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">库存: {{ overview.availableBooks }}</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <el-statistic title="总借阅次数" :value="overview.totalBorrows">
            <template #suffix>次</template>
          </el-statistic>
          <div class="stat-footer">
            <span :class="overview.borrowGrowth >= 0 ? 'growth-up' : 'growth-down'">
              {{ overview.borrowGrowth >= 0 ? '↑' : '↓' }} {{ Math.abs(overview.borrowGrowth) }}%
            </span>
            <span class="stat-label">较上期</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <el-statistic title="图书利用率" :value="overview.utilizationRate">
            <template #suffix>%</template>
          </el-statistic>
          <div class="stat-footer">
            <span class="stat-label">当前借出: {{ overview.currentBorrows }}</span>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 借阅趋势图 -->
    <el-card class="chart-card">
      <template #header>
        <span>借阅趋势分析</span>
      </template>
      <div ref="borrowTrendChart" style="height: 400px"></div>
    </el-card>

    <!-- 用户活跃度和图书分类 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span>用户活跃度分析</span>
          </template>
          <div ref="userActivityChart" style="height: 350px"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span>图书分类分布</span>
          </template>
          <div ref="categoryChart" style="height: 350px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 热门图书和活跃用户 -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="list-card">
          <template #header>
            <span>热门图书 TOP 10</span>
          </template>
          <el-table :data="hotBooks" style="width: 100%">
            <el-table-column type="index" label="排名" width="60" />
            <el-table-column prop="title" label="书名" />
            <el-table-column prop="author" label="作者" width="120" />
            <el-table-column prop="borrowCount" label="借阅次数" width="100" align="center">
              <template #default="{ row }">
                <el-tag type="danger">{{ row.borrowCount }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="list-card">
          <template #header>
            <span>活跃用户 TOP 10</span>
          </template>
          <el-table :data="activeUsers" style="width: 100%">
            <el-table-column type="index" label="排名" width="60" />
            <el-table-column prop="username" label="用户名" />
            <el-table-column prop="nickname" label="昵称" width="120" />
            <el-table-column prop="borrowCount" label="借阅次数" width="100" align="center">
              <template #default="{ row }">
                <el-tag type="success">{{ row.borrowCount }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Download } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import api from '@/api'

const dateRange = ref([])
const filterForm = reactive({
  startDate: '',
  endDate: '',
  period: 'day'
})

const overview = ref({
  totalUsers: 0,
  totalBooks: 0,
  totalBorrows: 0,
  availableBooks: 0,
  currentBorrows: 0,
  utilizationRate: 0,
  userGrowth: 0,
  borrowGrowth: 0
})

const hotBooks = ref([])
const activeUsers = ref([])

const borrowTrendChart = ref(null)
const userActivityChart = ref(null)
const categoryChart = ref(null)

let borrowTrendInstance = null
let userActivityInstance = null
let categoryInstance = null

const fetchStatistics = async () => {
  try {
    // 获取概览数据
    const overviewRes = await api.getStatisticsOverview(filterForm)
    overview.value = overviewRes.data

    // 获取借阅趋势
    const trendRes = await api.getBorrowTrend(filterForm)
    renderBorrowTrendChart(trendRes.data)

    // 获取用户活跃度
    const activityRes = await api.getUserActivity(filterForm)
    renderUserActivityChart(activityRes.data)

    // 获取图书分类分布
    const categoryRes = await api.getCategoryDistribution()
    renderCategoryChart(categoryRes.data)

    // 获取热门图书
    const hotBooksRes = await api.getHotBooks({ limit: 10 })
    hotBooks.value = hotBooksRes.data

    // 获取活跃用户
    const activeUsersRes = await api.getActiveUsers({ limit: 10 })
    activeUsers.value = activeUsersRes.data
  } catch (error) {
    ElMessage.error(error.message || '获取统计数据失败')
  }
}

const handleDateChange = (value) => {
  if (value) {
    filterForm.startDate = value[0]
    filterForm.endDate = value[1]
  } else {
    filterForm.startDate = ''
    filterForm.endDate = ''
  }
  fetchStatistics()
}

const handleExport = async () => {
  try {
    const params = { ...filterForm }
    const res = await api.exportStatistics(params)
    
    // 创建下载链接
    const blob = new Blob([res.data], { type: 'application/vnd.ms-excel' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `统计报表_${new Date().getTime()}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error(error.message || '导出失败')
  }
}

const renderBorrowTrendChart = (data) => {
  if (!borrowTrendInstance) {
    borrowTrendInstance = echarts.init(borrowTrendChart.value)
  }

  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['借阅申请', '批准', '拒绝', '归还']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: data.dates || []
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '借阅申请',
        type: 'line',
        data: data.pending || [],
        smooth: true
      },
      {
        name: '批准',
        type: 'line',
        data: data.borrowed || [],
        smooth: true
      },
      {
        name: '拒绝',
        type: 'line',
        data: data.rejected || [],
        smooth: true
      },
      {
        name: '归还',
        type: 'line',
        data: data.returned || [],
        smooth: true
      }
    ]
  }

  borrowTrendInstance.setOption(option)
}

const renderUserActivityChart = (data) => {
  if (!userActivityInstance) {
    userActivityInstance = echarts.init(userActivityChart.value)
  }

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data.dates || []
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '活跃用户数',
        type: 'bar',
        data: data.activeUsers || [],
        itemStyle: {
          color: '#409EFF'
        }
      }
    ]
  }

  userActivityInstance.setOption(option)
}

const renderCategoryChart = (data) => {
  if (!categoryInstance) {
    categoryInstance = echarts.init(categoryChart.value)
  }

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '图书分类',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: data.map(item => ({
          value: item.count,
          name: item.category
        }))
      }
    ]
  }

  categoryInstance.setOption(option)
}

onMounted(async () => {
  // 设置默认时间范围为最近30天
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - 30)
  dateRange.value = [start, end]
  filterForm.startDate = start
  filterForm.endDate = end

  await nextTick()
  await fetchStatistics()

  // 监听窗口大小变化
  window.addEventListener('resize', () => {
    borrowTrendInstance?.resize()
    userActivityInstance?.resize()
    categoryInstance?.resize()
  })
})
</script>

<style scoped>
.statistics-container {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.overview-row {
  margin-bottom: 20px;
}

.chart-card {
  margin-bottom: 20px;
}

.list-card {
  margin-bottom: 20px;
}

.stat-footer {
  margin-top: 10px;
  font-size: 12px;
  color: #909399;
}

.growth-up {
  color: #67c23a;
  margin-right: 5px;
}

.growth-down {
  color: #f56c6c;
  margin-right: 5px;
}

.stat-label {
  color: #909399;
}
</style>
