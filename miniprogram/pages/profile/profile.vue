<template>
  <view class="container">
    <!-- 用户信息 -->
    <view class="user-header">
      <view v-if="isLoggedIn" class="user-info">
        <image :src="userInfo.avatarUrl || '/static/default-avatar.png'" class="avatar" mode="aspectFill"></image>
        <view class="user-detail">
          <text class="nickname">{{ userInfo.nickName || '图书爱好者' }}</text>
          <text class="user-id">ID: {{ userInfo._id || '-' }}</text>
        </view>
      </view>
      <view v-else class="login-prompt" @click="handleLogin">
        <image src="/static/default-avatar.png" class="avatar" mode="aspectFill"></image>
        <view class="user-detail">
          <text class="nickname">点击登录</text>
          <text class="user-id">登录后享受更多功能</text>
        </view>
      </view>
    </view>

    <!-- 统计卡片 -->
    <view v-if="isLoggedIn" class="stats-section">
      <view class="section-title">📊 我的统计</view>
      <view class="stats-cards">
        <view class="stat-card" @click="goToBorrowList('current')">
          <text class="stat-value">{{ stats.currentBorrows }}</text>
          <text class="stat-label">当前借阅</text>
        </view>
        <view class="stat-card" @click="goToBorrowList('history')">
          <text class="stat-value">{{ stats.totalBorrows }}</text>
          <text class="stat-label">历史借阅</text>
        </view>
        <view class="stat-card" @click="goToFavorites">
          <text class="stat-value">{{ stats.favorites }}</text>
          <text class="stat-label">收藏图书</text>
        </view>
      </view>
    </view>

    <!-- 功能列表 -->
    <view class="menu-section">
      <view class="section-title">📚 我的功能</view>
      <view class="menu-list">
        <view class="menu-item" @click="goToBorrowList('current')">
          <view class="menu-left">
            <text class="menu-icon">📖</text>
            <text class="menu-text">借阅记录</text>
          </view>
          <text class="menu-arrow">></text>
        </view>
        <view class="menu-item" @click="goToFavorites">
          <view class="menu-left">
            <text class="menu-icon">📚</text>
            <text class="menu-text">我的书架</text>
          </view>
          <text class="menu-arrow">></text>
        </view>
        <view class="menu-item" @click="goToReadingHistory">
          <view class="menu-left">
            <text class="menu-icon">📜</text>
            <text class="menu-text">阅读历史</text>
          </view>
          <text class="menu-arrow">></text>
        </view>
        <view class="menu-item" @click="goToSettings">
          <view class="menu-left">
            <text class="menu-icon">⚙️</text>
            <text class="menu-text">设置</text>
          </view>
          <text class="menu-arrow">></text>
        </view>
        <view class="menu-item" @click="goToAbout">
          <view class="menu-left">
            <text class="menu-icon">ℹ️</text>
            <text class="menu-text">关于我们</text>
          </view>
          <text class="menu-arrow">></text>
        </view>
      </view>
    </view>

    <!-- 退出登录 -->
    <view v-if="isLoggedIn" class="logout-section">
      <button class="logout-btn" @click="handleLogout">退出登录</button>
    </view>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { getUserStats } from '@/utils/api'

export default {
  data() {
    return {
      stats: {
        currentBorrows: 0,
        totalBorrows: 0,
        favorites: 0
      }
    }
  },
  computed: {
    ...mapGetters('user', ['isLoggedIn', 'userInfo'])
  },
  onShow() {
    if (this.isLoggedIn) {
      this.loadStats()
    }
  },
  methods: {
    ...mapActions('user', ['wechatLogin', 'logout']),

    async loadStats() {
      try {
        // 加载用户统计数据
        const stats = await getUserStats(this.userInfo._id)
        this.stats = stats

        // 加载收藏数量
        const favorites = uni.getStorageSync('favorites') || []
        this.stats.favorites = favorites.length
      } catch (error) {
        console.error('加载统计数据失败:', error)
      }
    },

    async handleLogin() {
      try {
        uni.showLoading({ title: '登录中...' })
        
        // 获取微信授权
        const loginRes = await uni.login()
        
        // 调用后端登录接口
        await this.wechatLogin(loginRes.code)
        
        uni.hideLoading()
        uni.showToast({
          title: '登录成功',
          icon: 'success'
        })
        
        // 重新加载数据
        this.loadStats()
      } catch (error) {
        uni.hideLoading()
        console.error('登录失败:', error)
        uni.showToast({
          title: '登录失败',
          icon: 'none'
        })
      }
    },

    handleLogout() {
      uni.showModal({
        title: '提示',
        content: '确定要退出登录吗？',
        success: (res) => {
          if (res.confirm) {
            this.logout()
            uni.showToast({
              title: '已退出登录',
              icon: 'success'
            })
          }
        }
      })
    },

    goToBorrowList(tab) {
      if (!this.isLoggedIn) {
        this.showLoginTip()
        return
      }
      uni.switchTab({
        url: '/pages/borrow-list/borrow-list'
      })
    },

    goToFavorites() {
      if (!this.isLoggedIn) {
        this.showLoginTip()
        return
      }
      uni.showToast({
        title: '功能开发中',
        icon: 'none'
      })
    },

    goToReadingHistory() {
      if (!this.isLoggedIn) {
        this.showLoginTip()
        return
      }
      uni.showToast({
        title: '功能开发中',
        icon: 'none'
      })
    },

    goToSettings() {
      uni.showToast({
        title: '功能开发中',
        icon: 'none'
      })
    },

    goToAbout() {
      uni.showModal({
        title: '关于我们',
        content: '微信图书管理小程序 v1.0\n\n一个简单易用的图书借阅管理系统',
        showCancel: false
      })
    },

    showLoginTip() {
      uni.showModal({
        title: '提示',
        content: '请先登录',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            this.handleLogin()
          }
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background-color: #f8f8f8;
  padding-bottom: 40rpx;
}

.user-header {
  padding: 40rpx 30rpx;
  background: linear-gradient(135deg, #3cc51f 0%, #2aa515 100%);
}

.user-info,
.login-prompt {
  display: flex;
  align-items: center;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
  margin-right: 30rpx;
}

.user-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.nickname {
  font-size: 36rpx;
  font-weight: bold;
  color: #fff;
  margin-bottom: 10rpx;
}

.user-id {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.8);
}

.stats-section {
  margin: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
  padding: 0 10rpx;
}

.stats-cards {
  display: flex;
  justify-content: space-between;
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx 0;
}

.stat-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-right: 1rpx solid #f5f5f5;

  &:last-child {
    border-right: none;
  }
}

.stat-value {
  font-size: 48rpx;
  font-weight: bold;
  color: #3cc51f;
  margin-bottom: 10rpx;
}

.stat-label {
  font-size: 26rpx;
  color: #999;
}

.menu-section {
  margin: 20rpx;
}

.menu-list {
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx;
  border-bottom: 1rpx solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }
}

.menu-left {
  display: flex;
  align-items: center;
}

.menu-icon {
  font-size: 40rpx;
  margin-right: 20rpx;
}

.menu-text {
  font-size: 30rpx;
  color: #333;
}

.menu-arrow {
  font-size: 32rpx;
  color: #ccc;
}

.logout-section {
  margin: 40rpx 20rpx 20rpx;
}

.logout-btn {
  width: 100%;
  height: 80rpx;
  line-height: 80rpx;
  background-color: #fff;
  color: #dd524d;
  border-radius: 40rpx;
  font-size: 30rpx;
  border: none;
}
</style>
