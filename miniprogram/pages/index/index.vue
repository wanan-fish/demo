<template>
  <view class="container">
    <view class="header">
      <view class="search-bar" @click="goToSearch">
        <text class="search-icon">🔍</text>
        <text class="search-placeholder">搜索图书</text>
      </view>
    </view>
    
    <view class="content">
      <view class="section">
        <view class="section-title">推荐图书</view>
        <view class="book-list">
          <view 
            v-for="book in recommendBooks" 
            :key="book._id"
            class="book-item"
            @click="goToDetail(book._id)"
          >
            <image :src="book.coverUrl" class="book-cover" mode="aspectFill"></image>
            <view class="book-info">
              <text class="book-title">{{ book.title }}</text>
              <text class="book-author">{{ book.author }}</text>
            </view>
          </view>
        </view>
      </view>
      
      <view class="section">
        <view class="section-title">热门分类</view>
        <view class="category-list">
          <view 
            v-for="category in categories" 
            :key="category.id"
            class="category-item"
            @click="goToCategory(category.name)"
          >
            <text>{{ category.name }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { getRecommendations } from '@/utils/api'

export default {
  data() {
    return {
      recommendBooks: [],
      categories: [
        { id: 1, name: '文学' },
        { id: 2, name: '历史' },
        { id: 3, name: '科技' },
        { id: 4, name: '艺术' },
        { id: 5, name: '经济' },
        { id: 6, name: '教育' }
      ]
    }
  },
  computed: {
    ...mapGetters('user', ['isLoggedIn', 'userInfo'])
  },
  onLoad() {
    this.loadRecommendations()
  },
  methods: {
    ...mapActions('user', ['wechatLogin']),
    
    async loadRecommendations() {
      try {
        if (this.isLoggedIn && this.userInfo) {
          const books = await getRecommendations(this.userInfo._id)
          this.recommendBooks = books
        }
      } catch (error) {
        console.error('加载推荐失败:', error)
      }
    },
    
    goToSearch() {
      uni.navigateTo({
        url: '/pages/search/search'
      })
    },
    
    goToDetail(bookId) {
      uni.navigateTo({
        url: `/pages/book-detail/book-detail?id=${bookId}`
      })
    },
    
    goToCategory(category) {
      uni.navigateTo({
        url: `/pages/search/search?category=${category}`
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

.header {
  padding: 20rpx;
  background-color: #fff;
}

.search-bar {
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  background-color: #f5f5f5;
  border-radius: 50rpx;
}

.search-icon {
  margin-right: 10rpx;
}

.search-placeholder {
  color: #999;
  font-size: 28rpx;
}

.content {
  padding: 20rpx;
}

.section {
  margin-bottom: 40rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
}

.book-list {
  display: flex;
  overflow-x: auto;
  white-space: nowrap;
}

.book-item {
  display: inline-block;
  width: 200rpx;
  margin-right: 20rpx;
}

.book-cover {
  width: 200rpx;
  height: 280rpx;
  border-radius: 8rpx;
}

.book-info {
  margin-top: 10rpx;
}

.book-title {
  display: block;
  font-size: 28rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.book-author {
  display: block;
  font-size: 24rpx;
  color: #999;
  margin-top: 5rpx;
}

.category-list {
  display: flex;
  flex-wrap: wrap;
}

.category-item {
  padding: 20rpx 40rpx;
  margin: 0 20rpx 20rpx 0;
  background-color: #fff;
  border-radius: 50rpx;
  font-size: 28rpx;
}
</style>
