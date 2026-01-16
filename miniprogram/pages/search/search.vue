<template>
  <view class="container">
    <!-- 搜索栏 -->
    <view class="search-header">
      <view class="search-box">
        <text class="search-icon">🔍</text>
        <input 
          class="search-input" 
          v-model="keyword" 
          placeholder="搜索书名、作者、ISBN"
          @confirm="handleSearch"
          focus
        />
        <text v-if="keyword" class="clear-icon" @click="clearKeyword">×</text>
      </view>
      <text class="cancel-btn" @click="goBack">取消</text>
    </view>

    <!-- 搜索历史 -->
    <view v-if="!keyword && !searchResults.length" class="history-section">
      <view v-if="searchHistory.length" class="section">
        <view class="section-header">
          <text class="section-title">🕐 搜索历史</text>
          <text class="clear-all" @click="clearHistory">清空历史</text>
        </view>
        <view class="tag-list">
          <view 
            v-for="(item, index) in searchHistory" 
            :key="index"
            class="tag-item"
            @click="searchByHistory(item)"
          >
            <text>{{ item }}</text>
            <text class="tag-close" @click.stop="removeHistory(index)">×</text>
          </view>
        </view>
      </view>

      <!-- 热门搜索 -->
      <view class="section">
        <view class="section-title">🔥 热门搜索</view>
        <view class="tag-list">
          <view 
            v-for="item in hotSearches" 
            :key="item"
            class="tag-item hot"
            @click="searchByHistory(item)"
          >
            <text>{{ item }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 搜索结果 -->
    <view v-if="searchResults.length" class="results-section">
      <view class="result-header">
        <text>搜索结果 ({{ total }}本)</text>
      </view>
      <view class="book-list">
        <view 
          v-for="book in searchResults" 
          :key="book._id"
          class="book-item"
          @click="goToDetail(book._id)"
        >
          <image :src="book.coverUrl || '/static/default-book.png'" class="book-cover" mode="aspectFill"></image>
          <view class="book-info">
            <text class="book-title">{{ book.title }}</text>
            <text class="book-author">作者: {{ book.author }}</text>
            <text class="book-isbn">ISBN: {{ book.isbn || '暂无' }}</text>
            <view class="book-status">
              <text :class="['status-text', book.availableCopies > 0 ? 'available' : 'unavailable']">
                {{ book.availableCopies > 0 ? '✅ 可借' : '❌ 已借完' }}
              </text>
              <text class="stock-text">({{ book.availableCopies }}/{{ book.totalCopies }})</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 加载更多 -->
      <view v-if="hasMore" class="load-more" @click="loadMore">
        <text>{{ loading ? '加载中...' : '加载更多' }}</text>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-if="searched && !searchResults.length" class="empty-state">
      <text class="empty-icon">📚</text>
      <text class="empty-text">未找到相关图书</text>
      <text class="empty-hint">试试其他关键词吧</text>
    </view>
  </view>
</template>

<script>
import { searchBooks } from '@/utils/api'

export default {
  data() {
    return {
      keyword: '',
      searchResults: [],
      searchHistory: [],
      hotSearches: ['人工智能', 'Python', 'Vue.js', '数据结构', '算法导论', '深度学习'],
      page: 1,
      limit: 10,
      total: 0,
      loading: false,
      searched: false,
      hasMore: false
    }
  },
  onLoad(options) {
    // 从历史记录加载
    const history = uni.getStorageSync('searchHistory') || []
    this.searchHistory = history

    // 如果有传入的分类参数
    if (options.category) {
      this.keyword = options.category
      this.handleSearch()
    }
  },
  methods: {
    async handleSearch() {
      if (!this.keyword.trim()) {
        return
      }

      this.loading = true
      this.searched = true
      this.page = 1
      this.searchResults = []

      try {
        const res = await searchBooks({
          keyword: this.keyword,
          page: this.page,
          limit: this.limit
        })

        this.searchResults = res.list || []
        this.total = res.total || 0
        this.hasMore = this.searchResults.length < this.total

        // 保存搜索历史
        this.saveHistory(this.keyword)
      } catch (error) {
        console.error('搜索失败:', error)
        uni.showToast({
          title: '搜索失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },

    async loadMore() {
      if (this.loading || !this.hasMore) {
        return
      }

      this.loading = true
      this.page++

      try {
        const res = await searchBooks({
          keyword: this.keyword,
          page: this.page,
          limit: this.limit
        })

        this.searchResults = [...this.searchResults, ...(res.list || [])]
        this.hasMore = this.searchResults.length < this.total
      } catch (error) {
        console.error('加载更多失败:', error)
        this.page--
      } finally {
        this.loading = false
      }
    },

    saveHistory(keyword) {
      let history = this.searchHistory.filter(item => item !== keyword)
      history.unshift(keyword)
      history = history.slice(0, 10) // 只保留最近10条
      this.searchHistory = history
      uni.setStorageSync('searchHistory', history)
    },

    searchByHistory(keyword) {
      this.keyword = keyword
      this.handleSearch()
    },

    removeHistory(index) {
      this.searchHistory.splice(index, 1)
      uni.setStorageSync('searchHistory', this.searchHistory)
    },

    clearHistory() {
      uni.showModal({
        title: '提示',
        content: '确定清空搜索历史吗？',
        success: (res) => {
          if (res.confirm) {
            this.searchHistory = []
            uni.removeStorageSync('searchHistory')
          }
        }
      })
    },

    clearKeyword() {
      this.keyword = ''
      this.searchResults = []
      this.searched = false
    },

    goToDetail(bookId) {
      uni.navigateTo({
        url: `/pages/book-detail/book-detail?id=${bookId}`
      })
    },

    goBack() {
      uni.navigateBack()
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background-color: #f8f8f8;
}

.search-header {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;
}

.search-box {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 15rpx 25rpx;
  background-color: #f5f5f5;
  border-radius: 50rpx;
}

.search-icon {
  margin-right: 10rpx;
  font-size: 28rpx;
}

.search-input {
  flex: 1;
  font-size: 28rpx;
}

.clear-icon {
  font-size: 40rpx;
  color: #999;
  padding: 0 10rpx;
}

.cancel-btn {
  margin-left: 20rpx;
  font-size: 28rpx;
  color: #3cc51f;
}

.history-section {
  padding: 20rpx;
}

.section {
  margin-bottom: 40rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
}

.clear-all {
  font-size: 24rpx;
  color: #999;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
}

.tag-item {
  display: flex;
  align-items: center;
  padding: 15rpx 30rpx;
  margin: 0 20rpx 20rpx 0;
  background-color: #fff;
  border-radius: 50rpx;
  font-size: 28rpx;

  &.hot {
    background-color: #fff5f5;
    color: #ff6b6b;
  }
}

.tag-close {
  margin-left: 10rpx;
  font-size: 32rpx;
  color: #999;
}

.results-section {
  padding: 20rpx;
}

.result-header {
  margin-bottom: 20rpx;
  font-size: 28rpx;
  color: #666;
}

.book-list {
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.book-item {
  display: flex;
  padding: 20rpx;
  border-bottom: 1rpx solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }
}

.book-cover {
  width: 120rpx;
  height: 160rpx;
  border-radius: 8rpx;
  margin-right: 20rpx;
}

.book-info {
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

.book-author,
.book-isbn {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 5rpx;
}

.book-status {
  display: flex;
  align-items: center;
}

.status-text {
  font-size: 24rpx;
  margin-right: 10rpx;

  &.available {
    color: #3cc51f;
  }

  &.unavailable {
    color: #999;
  }
}

.stock-text {
  font-size: 24rpx;
  color: #999;
}

.load-more {
  text-align: center;
  padding: 30rpx;
  font-size: 28rpx;
  color: #999;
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
  color: #333;
  margin-bottom: 15rpx;
}

.empty-hint {
  font-size: 28rpx;
  color: #999;
}
</style>
