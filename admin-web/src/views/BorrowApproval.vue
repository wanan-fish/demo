<template>
  <div class="borrow-approval-page">
    <h1 class="page-title">借阅审核</h1>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">⏰</div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.pending }}</div>
              <div class="stat-label">待审核</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon approved">✅</div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.approved }}</div>
              <div class="stat-label">今日已批准</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon rejected">❌</div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.rejected }}</div>
              <div class="stat-label">今日已拒绝</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选和操作栏 -->
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="全部状态">
            <el-option label="全部" value="" />
            <el-option label="待审核" value="pending" />
            <el-option label="已批准" value="borrowed" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>
        <el-form-item label="用户">
          <el-input 
            v-model="filterForm.userName" 
            placeholder="用户昵称"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleFilter">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 借阅列表 -->
    <el-card class="table-card">
      <el-table 
        :data="borrowList" 
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="图书" min-width="200">
          <template #default="{ row }">
            <div class="book-info">
              <el-image 
                :src="row.book?.coverUrl || '/default-book.png'" 
                fit="cover"
                style="width: 50px; height: 70px; border-radius: 4px; margin-right: 10px;"
              />
              <div>
                <div class="book-title">{{ row.book?.title || '未知图书' }}</div>
                <div class="book-author">{{ row.book?.author || '-' }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="用户" width="150">
          <template #default="{ row }">
            <div class="user-info">
              <el-avatar :src="row.user?.avatarUrl" size="small" />
              <span style="margin-left: 8px;">{{ row.user?.nickName || '未知用户' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="申请时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="审核人" width="120">
          <template #default="{ row }">
            {{ row.approvedBy || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="审核时间" width="180">
          <template #default="{ row }">
            {{ row.approveDate ? formatDate(row.approveDate) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <template v-if="row.status === 'pending'">
              <el-button type="success" size="small" @click="handleApprove(row)">批准</el-button>
              <el-button type="danger" size="small" @click="handleReject(row)">拒绝</el-button>
            </template>
            <template v-else>
              <el-button type="info" size="small" @click="handleViewDetail(row)">查看</el-button>
            </template>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.limit"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleFilter"
        @current-change="handleFilter"
        style="margin-top: 20px; justify-content: flex-end;"
      />
    </el-card>

    <!-- 拒绝原因对话框 -->
    <el-dialog 
      v-model="rejectDialogVisible" 
      title="拒绝原因"
      width="500px"
    >
      <el-form :model="rejectForm">
        <el-form-item label="拒绝原因">
          <el-input 
            v-model="rejectForm.reason" 
            type="textarea" 
            :rows="4"
            placeholder="请输入拒绝原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmReject" :loading="submitting">确定拒绝</el-button>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog 
      v-model="detailDialogVisible" 
      title="借阅详情"
      width="600px"
    >
      <el-descriptions :column="1" border v-if="currentBorrow">
        <el-descriptions-item label="图书">{{ currentBorrow.book?.title }}</el-descriptions-item>
        <el-descriptions-item label="作者">{{ currentBorrow.book?.author }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ currentBorrow.user?.nickName }}</el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ formatDate(currentBorrow.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentBorrow.status)">
            {{ getStatusText(currentBorrow.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核人" v-if="currentBorrow.approvedBy">
          {{ currentBorrow.approvedBy }}
        </el-descriptions-item>
        <el-descriptions-item label="审核时间" v-if="currentBorrow.approveDate">
          {{ formatDate(currentBorrow.approveDate) }}
        </el-descriptions-item>
        <el-descriptions-item label="借阅日期" v-if="currentBorrow.borrowDate">
          {{ formatDate(currentBorrow.borrowDate) }}
        </el-descriptions-item>
        <el-descriptions-item label="应还日期" v-if="currentBorrow.dueDate">
          {{ formatDate(currentBorrow.dueDate) }}
        </el-descriptions-item>
        <el-descriptions-item label="拒绝原因" v-if="currentBorrow.rejectReason">
          {{ currentBorrow.rejectReason }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getBorrowList, approveBorrow, rejectBorrow, getBorrowStats } from '@/api'

const loading = ref(false)
const submitting = ref(false)
const rejectDialogVisible = ref(false)
const detailDialogVisible = ref(false)

const stats = reactive({
  pending: 0,
  approved: 0,
  rejected: 0
})

const filterForm = reactive({
  status: 'pending',
  userName: ''
})

const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0
})

const borrowList = ref([])
const currentBorrow = ref(null)

const rejectForm = reactive({
  borrowId: '',
  reason: ''
})

onMounted(() => {
  loadStats()
  loadBorrows()
})

async function loadStats() {
  try {
    const data = await getBorrowStats()
    Object.assign(stats, data)
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

async function loadBorrows() {
  try {
    loading.value = true
    const params = {
      ...filterForm,
      page: pagination.page,
      limit: pagination.limit
    }
    const data = await getBorrowList(params)
    borrowList.value = data.list || []
    pagination.total = data.total || 0
  } catch (error) {
    console.error('加载借阅列表失败:', error)
    ElMessage.error('加载借阅列表失败')
  } finally {
    loading.value = false
  }
}

function handleFilter() {
  pagination.page = 1
  loadBorrows()
}

function handleReset() {
  filterForm.status = 'pending'
  filterForm.userName = ''
  handleFilter()
}

async function handleApprove(row) {
  try {
    await ElMessageBox.confirm('确定要批准这个借阅申请吗？', '提示', {
      type: 'success'
    })
    
    await approveBorrow(row._id, true)
    ElMessage.success('批准成功')
    loadStats()
    loadBorrows()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批准失败:', error)
      ElMessage.error(error.message || '批准失败')
    }
  }
}

function handleReject(row) {
  currentBorrow.value = row
  rejectForm.borrowId = row._id
  rejectForm.reason = ''
  rejectDialogVisible.value = true
}

async function confirmReject() {
  if (!rejectForm.reason.trim()) {
    ElMessage.warning('请输入拒绝原因')
    return
  }
  
  try {
    submitting.value = true
    await rejectBorrow(rejectForm.borrowId, rejectForm.reason)
    ElMessage.success('已拒绝')
    rejectDialogVisible.value = false
    loadStats()
    loadBorrows()
  } catch (error) {
    console.error('拒绝失败:', error)
    ElMessage.error(error.message || '拒绝失败')
  } finally {
    submitting.value = false
  }
}

function handleViewDetail(row) {
  currentBorrow.value = row
  detailDialogVisible.value = true
}

function getStatusType(status) {
  const typeMap = {
    pending: 'warning',
    borrowed: 'success',
    returned: 'info',
    rejected: 'danger'
  }
  return typeMap[status] || 'info'
}

function getStatusText(status) {
  const textMap = {
    pending: '待审核',
    borrowed: '已批准',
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
.borrow-approval-page {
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

    &.pending {
      background-color: #fff7e6;
    }

    &.approved {
      background-color: #f0f9ff;
    }

    &.rejected {
      background-color: #fff1f0;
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

.filter-card {
  margin-bottom: 20px;
}

.book-info {
  display: flex;
  align-items: center;

  .book-title {
    font-weight: 500;
    margin-bottom: 4px;
  }

  .book-author {
    font-size: 12px;
    color: #909399;
  }
}

.user-info {
  display: flex;
  align-items: center;
}
</style>
