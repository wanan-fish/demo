<template>
  <view class="container">
    <!-- 标签切换 -->
    <view class="tabs">
      <view 
        :class="['tab-item', activeTab === 'current' ? 'active' : '']"
        @click="switchTab('current')"
      >
        <text>当前借阅</text>
      </view>
      <view 
        :class="['tab-item', activeTab === 'history' ? 'active' : '']"
        @click="switchTab('history')"
      >
        <text>历史记录</text>
      </view>
    </view>

    <!-- 当前借阅 -->
    <view v-if="activeTab === 'current'" class="content">
      <view v-if="currentBorrows.length" class="borrow-list">
        <view class="list-header">
          <text>📚 当前借阅 ({{ currentBorrows.length }}本)</text>
        </view>
        <view 
          v-for="borrow in currentBorrows" 
          :key="borrow._id"
          class="borrow-item"
        >
          <image 
            :src="borrow.book?.coverUrl || '/static/default-book.png'" 
            class="book-cover" 
            mode="aspectFill"
            @click="goToDetail(borrow.bookId)"
          ></image>
          <view class="borrow-info">
            <text class="book-title">{{ borrow.book?.title || '未知图书' }}</text>
            <text class="borrow-date">借阅日期: {{ formatDate(borrow.borrowDate) }}</text>
            <text class="due-date">应还日期: {{ formatDate(borrow.dueDate) }}</text>
            <view class="status-row">
              <text :class="['status-tag', getStatusClass(borrow.status)]">
                {{ getStatusText(borrow.status) }}
              </text>
              <text v-if="isOverdue(borrow.dueDate)" class="overdue-tag">已逾期</text>
            </view>
          </view>
          <view class="borrow-actions">
            <button 
              v-if="borrow.status === 'borrowed'" 
              class="action-btn read"
              @click="goToReader(borrow.bookId)"
            >
              继续阅读
            </button>
            <button 
              v-if="borrow.status === 'borrowed'" 
              class="action-btn return"
              @click="handleReturn(borrow._id)"
            >
              归还
            </button>
          </view>
        </view>
      </view>
      <view v-else class="empty-state">
        <text class="empty-icon">📚</text>
        <text class="empty-text">暂无借阅记录</text>
        <button class="empty-btn" @click="goToSearch">去借书</button>
      </view>
    </view>

    <!-- 历史记录 -->
    <view v-if="activeTab === 'history'" class="content">
      <!-- 筛选 -->
      <view class="filter-bar">
        <view 
          v-for="filter in filters" 
          :key="filter.value"
          :class="['filter-item', currentFilter === filter.value ? 'active' : '']"
          @click="changeFilter(filter.value)"
        >
          <text>{{ filter.label }}</text>
        </view>
      </view>

      <view v-if="historyBorrows.length" class="borrow-list">
        <view 
          v-for="borrow in historyBorrows" 
          :key="borrow._id"
          class="borrow-item history"
        >
          <image 
            :src="borrow.book?.coverUrl || '/static/default-book.png'" 
            class="book-cover" 
            mode="aspectFill"
            @click="goToDetail(borrow.bookId)"
          ></image>
          <view class="borrow-info">
            <text class="book-title">{{ borrow.book?.title || '未知图书' }}</text>
            <text class="borrow-date">借阅: {{ formatDate(borrow.borrowDate) }}</text>
            <text v-if="borrow.returnDate" class="borrow-date">
              归还: {{ formatDate(borrow.returnDate) }}
            </text>
            <text :class="['status-tag', getStatusClass(borrow.status)]">
              {{ getStatusText(borrow.status) }}
            </text>
          </view>
        </view>
      </view>
      <view v-else class="empty-state">
        <text class="empty-icon">📋</text>
        <text class="empty-text">暂无历史记录</text>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { getUserBorrows, returnBook } from '@/utils/api'

export default {
  data() {
    return {
      activeTab: 'current',
      currentBorrows: [],
      historyBorrows: [],
      currentFilter: 'all',
      filters: [
        { label: '全部', value: 'all' },
        { label: '已归还', value: 'returned' },
        { label: '已拒绝', value: 'rejected' }
      ]
    }
  },
  computed: {
    ...mapGetters('user', ['isLoggedIn', 'userInfo'])
  },
  onShow() {
    if (this.isLoggedIn) {
      this.loadBorrows()
    }
  },
  methods: {
    async loadBorrows() {
      try {
        // 加载当前借阅
        const currentRes = await getUserBorrows(this.userInfo._id, {
          status: 'borrowed,pending'
        })
        this.currentBorrows = currentRes.list || []

        // 加载历史记录
        const historyRes = await getUserBorrows(this.userInfo._id, {
          status: this.currentFilter === 'all' ? 'returned,rejected' : this.currentFilter
        })
        this.historyBorrows = historyRes.list || []
      } catch (error) {
        console.error('加载借阅记录失败:', error)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
      }
    },

    switchTab(tab) {
      this.activeTab = tab
    },

    async changeFilter(filter) {
      this.currentFilter = filter
      await this.loadBorrows()
    },

    async handleReturn(borrowId) {
      uni.showModal({
        title: '确认归还',
        content: '确定要归还这本图书吗？',
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({ title: '处理中...' })
              await returnBook(borrowId)
              uni.hideLoading()
              
              uni.showToast({
                title: '归还成功',
                icon: 'success'
              })
              
              // 重新加载数据
              await this.loadBorrows()
            } catch (error) {
              uni.hideLoading()
              console.error('归还失败:', error)
              uni.showToast({
                title: error.message || '归还失败',
                icon: 'none'
              })
            }
          }
        }
      })
    },

    formatDate(date) {
      if (!date) return '-'
      const d = new Date(date)
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    },

    isOverdue(dueDate) {
      if (!dueDate) return false
      return new Date(dueDate) < new Date()
    },

    getStatusText(status) {
      const statusMap = {
        pending: '审核中',
        borrowed: '借阅中',
        returned: '已归还',
        rejected: '已拒绝'
      }
      return statusMap[status] || status
    },

    getStatusClass(status) {
      return status
    },

    goToDetail(bookId) {
      uni.navigateTo({
        url: `/pages/book-detail/book-detail?id=${bookId}`
      })
    },

    goToReader(bookId) {
      uni.navigateTo({
        url: `/pages/reader/reader?bookId=${bookId}`
      })
    },

    goToSearch() {
      uni.switchTab({
        url: '/pages/index/index'
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background-color: #f8f8f8;
}

.tabs {
  display: flex;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 30rpx 0;
  font-size: 30rpx;
  color: #666;
  position: relative;

  &.active {
    color: #3cc51f;
    font-weight: bold;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 60rpx;
      height: 4rpx;
      background-color: #3cc51f;
      border-radius: 2rpx;
    }
  }
}

.content {
  padding: 20rpx;
}

.list-header {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 20rpx;
}

.filter-bar {
  display: flex;
  margin-bottom: 20rpx;
}

.filter-item {
  padding: 15rpx 30rpx;
  margin-right: 20rpx;
  background-color: #fff;
  border-radius: 50rpx;
  font-size: 26rpx;
  color: #666;

  &.active {
    background-color: #3cc51f;
    color: #fff;
  }
}

.borrow-list {
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.borrow-item {
  display: flex;
  padding: 25rpx;
  border-bottom: 1rpx solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }

  &.history {
    .book-cover {
      width: 100rpx;
      height: 140rpx;
    }
  }
}

.book-cover {
  width: 120rpx;
  height: 160rpx;
  border-radius: 8rpx;
  margin-right: 20rpx;
}

.borrow-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.book-title {
  font-size: 30rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.borrow-date,
.due-date {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 5rpx;
}

.status-row {
  display: flex;
  align-items: center;
}

.status-tag {
  display: inline-block;
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
  font-size: 22rpx;
  margin-right: 10rpx;

  &.pending {
    background-color: #fff5e6;
    color: #f0ad4e;
  }

  &.borrowed {
    background-color: #e6f7ff;
    color: #1890ff;
  }

  &.returned {
    background-color: #f0f9ff;
    color: #3cc51f;
  }

  &.rejected {
    background-color: #fff1f0;
    color: #dd524d;
  }
}

.overdue-tag {
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
  font-size: 22rpx;
  background-color: #fff1f0;
  color: #dd524d;
}

.borrow-actions {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.action-btn {
  padding: 15rpx 25rpx;
  margin-bottom: 10rpx;
  border-radius: 30rpx;
  font-size: 24rpx;
  border: none;

  &.read {
    background-color: #3cc51f;
    color: #fff;
  }

  &.return {
    background-color: #f5f5f5;
    color: #666;
  }

  &:last-child {
    margin-bottom: 0;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 200rpx 0;
}

.empty-icon {
  font-size: 120rpx;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 32rpx;
  color: #999;
  margin-bottom: 40rpx;
}

.empty-btn {
  padding: 20rpx 60rpx;
  background-color: #3cc51f;
  color: #fff;
  border-radius: 50rpx;
  font-size: 28rpx;
  border: none;
}
</style>
