<template>
  <view class="container">
    <view v-if="book" class="content">
      <!-- 图书封面和基本信息 -->
      <view class="book-header">
        <image :src="book.coverUrl || '/static/default-book.png'" class="book-cover" mode="aspectFill"></image>
        <view class="book-basic">
          <text class="book-title">{{ book.title }}</text>
          <text class="book-meta">作者: {{ book.author }}</text>
          <text class="book-meta">ISBN: {{ book.isbn || '暂无' }}</text>
          <text class="book-meta">分类: {{ book.category || '未分类' }}</text>
        </view>
      </view>

      <!-- 库存状态 -->
      <view class="section">
        <view class="section-title">📊 库存状态</view>
        <view class="stock-info">
          <view class="stock-item">
            <text class="stock-label">总藏书</text>
            <text class="stock-value">{{ book.totalCopies }}本</text>
          </view>
          <view class="stock-item">
            <text class="stock-label">可借</text>
            <text class="stock-value available">{{ book.availableCopies }}本</text>
          </view>
          <view class="stock-item">
            <text class="stock-label">当前状态</text>
            <text :class="['stock-status', book.availableCopies > 0 ? 'available' : 'unavailable']">
              {{ book.availableCopies > 0 ? '✅ 可借阅' : '❌ 已借完' }}
            </text>
          </view>
        </view>
      </view>

      <!-- 内容简介 -->
      <view class="section">
        <view class="section-title">📝 内容简介</view>
        <view class="description">
          <text :class="['description-text', expanded ? 'expanded' : '']">
            {{ book.description || '暂无简介' }}
          </text>
          <text v-if="book.description && book.description.length > 100" class="expand-btn" @click="toggleExpand">
            {{ expanded ? '收起' : '展开全部' }}
          </text>
        </view>
      </view>

      <!-- 标签 -->
      <view v-if="book.tags && book.tags.length" class="section">
        <view class="section-title">🏷️ 标签</view>
        <view class="tag-list">
          <view v-for="tag in book.tags" :key="tag" class="tag-item">
            <text>{{ tag }}</text>
          </view>
        </view>
      </view>

      <!-- 相似推荐 -->
      <view v-if="similarBooks.length" class="section">
        <view class="section-title">📚 相似推荐</view>
        <scroll-view class="similar-list" scroll-x>
          <view 
            v-for="item in similarBooks" 
            :key="item._id"
            class="similar-item"
            @click="goToDetail(item._id)"
          >
            <image :src="item.coverUrl || '/static/default-book.png'" class="similar-cover" mode="aspectFill"></image>
            <text class="similar-title">{{ item.title }}</text>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="footer">
      <button 
        class="action-btn secondary" 
        @click="toggleFavorite"
      >
        {{ isFavorite ? '❤️ 已收藏' : '🤍 收藏' }}
      </button>
      <button 
        class="action-btn primary" 
        :disabled="!canBorrow"
        @click="handleBorrow"
      >
        {{ borrowBtnText }}
      </button>
    </view>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading">
      <text>加载中...</text>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { getBookDetail, borrowBook, getSimilarBooks } from '@/utils/api'

export default {
  data() {
    return {
      bookId: '',
      book: null,
      similarBooks: [],
      expanded: false,
      loading: true,
      isFavorite: false,
      userBorrowStatus: null
    }
  },
  computed: {
    ...mapGetters('user', ['isLoggedIn', 'userInfo']),
    
    canBorrow() {
      if (!this.book) return false
      if (this.book.availableCopies <= 0) return false
      if (this.userBorrowStatus === 'borrowed' || this.userBorrowStatus === 'pending') return false
      return true
    },

    borrowBtnText() {
      if (!this.book) return '加载中...'
      if (this.userBorrowStatus === 'borrowed') return '已借阅'
      if (this.userBorrowStatus === 'pending') return '审核中'
      if (this.book.availableCopies <= 0) return '已借完'
      return '立即借阅'
    }
  },
  onLoad(options) {
    if (options.id) {
      this.bookId = options.id
      this.loadBookDetail()
      this.loadSimilarBooks()
    }
  },
  methods: {
    async loadBookDetail() {
      try {
        this.loading = true
        const book = await getBookDetail(this.bookId)
        this.book = book

        // 检查收藏状态
        this.checkFavoriteStatus()
        
        // 检查借阅状态
        this.checkBorrowStatus()
      } catch (error) {
        console.error('加载图书详情失败:', error)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },

    async loadSimilarBooks() {
      try {
        const books = await getSimilarBooks(this.bookId, 10)
        this.similarBooks = books
      } catch (error) {
        console.error('加载相似图书失败:', error)
      }
    },

    checkFavoriteStatus() {
      // 从本地存储检查收藏状态
      const favorites = uni.getStorageSync('favorites') || []
      this.isFavorite = favorites.includes(this.bookId)
    },

    checkBorrowStatus() {
      // TODO: 从后端检查用户的借阅状态
      // 这里暂时使用本地模拟
      this.userBorrowStatus = null
    },

    toggleExpand() {
      this.expanded = !this.expanded
    },

    toggleFavorite() {
      let favorites = uni.getStorageSync('favorites') || []
      
      if (this.isFavorite) {
        // 取消收藏
        favorites = favorites.filter(id => id !== this.bookId)
        uni.showToast({
          title: '已取消收藏',
          icon: 'success'
        })
      } else {
        // 添加收藏
        favorites.push(this.bookId)
        uni.showToast({
          title: '收藏成功',
          icon: 'success'
        })
      }
      
      this.isFavorite = !this.isFavorite
      uni.setStorageSync('favorites', favorites)
    },

    async handleBorrow() {
      if (!this.isLoggedIn) {
        uni.showModal({
          title: '提示',
          content: '请先登录',
          success: (res) => {
            if (res.confirm) {
              uni.switchTab({
                url: '/pages/profile/profile'
              })
            }
          }
        })
        return
      }

      if (!this.canBorrow) {
        return
      }

      uni.showModal({
        title: '确认借阅',
        content: `确定要借阅《${this.book.title}》吗？`,
        success: async (res) => {
          if (res.confirm) {
            try {
              uni.showLoading({ title: '提交中...' })
              await borrowBook(this.bookId)
              uni.hideLoading()
              
              uni.showToast({
                title: '借阅申请已提交',
                icon: 'success'
              })
              
              this.userBorrowStatus = 'pending'
            } catch (error) {
              uni.hideLoading()
              console.error('借阅失败:', error)
              uni.showToast({
                title: error.message || '借阅失败',
                icon: 'none'
              })
            }
          }
        }
      })
    },

    goToDetail(bookId) {
      uni.redirectTo({
        url: `/pages/book-detail/book-detail?id=${bookId}`
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background-color: #f8f8f8;
  padding-bottom: 120rpx;
}

.content {
  padding: 20rpx;
}

.book-header {
  display: flex;
  padding: 30rpx;
  background-color: #fff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.book-cover {
  width: 180rpx;
  height: 240rpx;
  border-radius: 12rpx;
  margin-right: 30rpx;
}

.book-basic {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.book-title {
  font-size: 34rpx;
  font-weight: bold;
  margin-bottom: 15rpx;
  line-height: 1.4;
}

.book-meta {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.section {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
}

.stock-info {
  display: flex;
  justify-content: space-around;
}

.stock-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stock-label {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 10rpx;
}

.stock-value {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;

  &.available {
    color: #3cc51f;
  }
}

.stock-status {
  font-size: 28rpx;

  &.available {
    color: #3cc51f;
  }

  &.unavailable {
    color: #999;
  }
}

.description {
  position: relative;
}

.description-text {
  font-size: 28rpx;
  line-height: 1.8;
  color: #666;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;

  &.expanded {
    -webkit-line-clamp: unset;
  }
}

.expand-btn {
  display: block;
  margin-top: 15rpx;
  font-size: 26rpx;
  color: #3cc51f;
  text-align: center;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
}

.tag-item {
  padding: 15rpx 30rpx;
  margin: 0 20rpx 20rpx 0;
  background-color: #f5f5f5;
  border-radius: 50rpx;
  font-size: 26rpx;
  color: #666;
}

.similar-list {
  white-space: nowrap;
}

.similar-item {
  display: inline-block;
  width: 160rpx;
  margin-right: 20rpx;
}

.similar-cover {
  width: 160rpx;
  height: 220rpx;
  border-radius: 8rpx;
}

.similar-title {
  display: block;
  margin-top: 10rpx;
  font-size: 26rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  padding: 20rpx;
  background-color: #fff;
  border-top: 1rpx solid #eee;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.action-btn {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  border-radius: 40rpx;
  font-size: 30rpx;
  border: none;

  &.secondary {
    margin-right: 20rpx;
    background-color: #f5f5f5;
    color: #333;
  }

  &.primary {
    background-color: #3cc51f;
    color: #fff;

    &[disabled] {
      background-color: #ccc;
      color: #999;
    }
  }
}

.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 200rpx 0;
  font-size: 28rpx;
  color: #999;
}
</style>
