<template>
  <view class="container">
    <!-- 顶部控制栏 -->
    <view v-if="showControls" class="top-bar">
      <view class="top-left" @click="goBack">
        <text class="icon">←</text>
        <text>退出</text>
      </view>
      <view class="top-center">
        <text class="chapter-title">{{ currentChapter }}</text>
      </view>
      <view class="top-right">
        <text class="icon" @click="showCatalog = true">☰</text>
        <text class="icon" @click="showSettings = true">⚙️</text>
      </view>
    </view>

    <!-- 阅读内容区 -->
    <scroll-view 
      class="content-area" 
      :style="contentStyle"
      scroll-y
      @click="toggleControls"
    >
      <view class="chapter-content" :style="textStyle">
        <text class="chapter-name">{{ currentChapter }}</text>
        <text class="content-text">{{ content }}</text>
      </view>
    </scroll-view>

    <!-- 底部翻页控制 -->
    <view v-if="showControls" class="bottom-bar">
      <view class="page-control">
        <button 
          class="page-btn" 
          :disabled="currentPage <= 1"
          @click="prevPage"
        >
          ◀ 上一页
        </button>
        <text class="page-info">{{ currentPage }}/{{ totalPages }}</text>
        <button 
          class="page-btn" 
          :disabled="currentPage >= totalPages"
          @click="nextPage"
        >
          下一页 ▶
        </button>
      </view>
      <view class="progress-bar">
        <slider 
          :value="progress" 
          :max="100" 
          @change="onProgressChange"
          activeColor="#3cc51f"
          backgroundColor="#e5e5e5"
        />
      </view>
    </view>

    <!-- 目录弹窗 -->
    <view v-if="showCatalog" class="modal" @click="showCatalog = false">
      <view class="catalog-panel" @click.stop>
        <view class="panel-header">
          <text class="panel-title">目录</text>
          <text class="close-btn" @click="showCatalog = false">×</text>
        </view>
        <scroll-view class="catalog-list" scroll-y>
          <view 
            v-for="(chapter, index) in chapters" 
            :key="index"
            :class="['catalog-item', index === currentChapterIndex ? 'active' : '']"
            @click="goToChapter(index)"
          >
            <text>{{ chapter.title }}</text>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- 设置弹窗 -->
    <view v-if="showSettings" class="modal" @click="showSettings = false">
      <view class="settings-panel" @click.stop>
        <view class="panel-header">
          <text class="panel-title">阅读设置</text>
          <text class="close-btn" @click="showSettings = false">×</text>
        </view>
        <view class="settings-content">
          <!-- 亮度调节 -->
          <view class="setting-item">
            <text class="setting-label">☀️ 亮度</text>
            <slider 
              :value="brightness" 
              :max="100" 
              @change="onBrightnessChange"
              activeColor="#3cc51f"
            />
          </view>

          <!-- 字体大小 -->
          <view class="setting-item">
            <text class="setting-label">🔤 字体大小</text>
            <view class="font-size-btns">
              <button 
                v-for="size in fontSizes" 
                :key="size.value"
                :class="['size-btn', fontSize === size.value ? 'active' : '']"
                @click="changeFontSize(size.value)"
              >
                {{ size.label }}
              </button>
            </view>
          </view>

          <!-- 主题切换 -->
          <view class="setting-item">
            <text class="setting-label">🎨 主题</text>
            <view class="theme-btns">
              <button 
                v-for="t in themes" 
                :key="t.value"
                :class="['theme-btn', theme === t.value ? 'active' : '']"
                :style="{ backgroundColor: t.bg, color: t.color }"
                @click="changeTheme(t.value)"
              >
                {{ t.label }}
              </button>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { getBookDetail, getReadingProgress, saveReadingProgress } from '@/utils/api'

export default {
  data() {
    return {
      bookId: '',
      book: null,
      showControls: false,
      showCatalog: false,
      showSettings: false,
      
      // 阅读内容
      currentChapterIndex: 0,
      currentChapter: '第一章',
      content: '',
      chapters: [],
      
      // 翻页
      currentPage: 1,
      totalPages: 100,
      progress: 0,
      
      // 设置
      brightness: 100,
      fontSize: 16,
      theme: 'light',
      
      fontSizes: [
        { label: '小', value: 14 },
        { label: '中', value: 16 },
        { label: '大', value: 18 },
        { label: '特大', value: 20 }
      ],
      
      themes: [
        { label: '日间', value: 'light', bg: '#ffffff', color: '#333333' },
        { label: '夜间', value: 'dark', bg: '#1a1a1a', color: '#cccccc' },
        { label: '护眼', value: 'green', bg: '#c7edcc', color: '#333333' },
        { label: '羊皮纸', value: 'paper', bg: '#f4ecd8', color: '#5c4a2c' }
      ]
    }
  },
  computed: {
    ...mapGetters('user', ['isLoggedIn', 'userInfo']),
    
    contentStyle() {
      const themeConfig = this.themes.find(t => t.value === this.theme)
      return {
        backgroundColor: themeConfig.bg,
        opacity: this.brightness / 100
      }
    },
    
    textStyle() {
      const themeConfig = this.themes.find(t => t.value === this.theme)
      return {
        fontSize: `${this.fontSize}px`,
        color: themeConfig.color
      }
    }
  },
  onLoad(options) {
    if (options.bookId) {
      this.bookId = options.bookId
      this.loadBook()
      this.loadProgress()
      this.loadSettings()
    }
  },
  onUnload() {
    // 页面卸载时保存进度
    this.saveProgress()
  },
  methods: {
    async loadBook() {
      try {
        const book = await getBookDetail(this.bookId)
        this.book = book
        
        // 模拟章节数据（实际应从后端获取）
        this.chapters = [
          { title: '第一章 开始', content: '这是第一章的内容...' },
          { title: '第二章 发展', content: '这是第二章的内容...' },
          { title: '第三章 高潮', content: '这是第三章的内容...' },
          { title: '第四章 结局', content: '这是第四章的内容...' }
        ]
        
        this.loadChapter(0)
      } catch (error) {
        console.error('加载图书失败:', error)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
      }
    },
    
    async loadProgress() {
      if (!this.isLoggedIn) return
      
      try {
        const progress = await getReadingProgress(this.userInfo._id, this.bookId)
        if (progress) {
          this.currentPage = progress.currentPage || 1
          this.totalPages = progress.totalPages || 100
          this.progress = progress.progress || 0
        }
      } catch (error) {
        console.error('加载进度失败:', error)
      }
    },
    
    loadSettings() {
      // 从本地存储加载设置
      const settings = uni.getStorageSync('readerSettings') || {}
      this.brightness = settings.brightness || 100
      this.fontSize = settings.fontSize || 16
      this.theme = settings.theme || 'light'
    },
    
    saveSettings() {
      uni.setStorageSync('readerSettings', {
        brightness: this.brightness,
        fontSize: this.fontSize,
        theme: this.theme
      })
    },
    
    async saveProgress() {
      if (!this.isLoggedIn) return
      
      try {
        await saveReadingProgress({
          userId: this.userInfo._id,
          bookId: this.bookId,
          currentPage: this.currentPage,
          totalPages: this.totalPages
        })
      } catch (error) {
        console.error('保存进度失败:', error)
      }
    },
    
    loadChapter(index) {
      if (index < 0 || index >= this.chapters.length) return
      
      this.currentChapterIndex = index
      this.currentChapter = this.chapters[index].title
      this.content = this.chapters[index].content
      
      // 模拟内容（实际应从后端获取完整内容）
      this.content = `${this.chapters[index].title}\n\n` + 
        '这是一段示例文本内容。'.repeat(50) + '\n\n' +
        '在实际应用中，这里应该显示从后端获取的完整章节内容。\n\n' +
        '支持长文本滚动阅读，用户可以通过上下滑动来阅读内容。\n\n' +
        '同时支持翻页功能，点击上一页/下一页按钮可以切换页面。'
    },
    
    toggleControls() {
      this.showControls = !this.showControls
    },
    
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--
        this.updateProgress()
        this.saveProgress()
      }
    },
    
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++
        this.updateProgress()
        this.saveProgress()
      }
    },
    
    updateProgress() {
      this.progress = Math.round((this.currentPage / this.totalPages) * 100)
    },
    
    onProgressChange(e) {
      const value = e.detail.value
      this.progress = value
      this.currentPage = Math.round((value / 100) * this.totalPages)
      this.saveProgress()
    },
    
    goToChapter(index) {
      this.loadChapter(index)
      this.showCatalog = false
    },
    
    onBrightnessChange(e) {
      this.brightness = e.detail.value
      this.saveSettings()
    },
    
    changeFontSize(size) {
      this.fontSize = size
      this.saveSettings()
    },
    
    changeTheme(theme) {
      this.theme = theme
      this.saveSettings()
    },
    
    goBack() {
      this.saveProgress()
      uni.navigateBack()
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.top-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 30rpx;
  background-color: rgba(0, 0, 0, 0.8);
  color: #fff;
  z-index: 100;
}

.top-left,
.top-right {
  display: flex;
  align-items: center;
  font-size: 28rpx;
}

.top-center {
  flex: 1;
  text-align: center;
  font-size: 28rpx;
}

.icon {
  font-size: 32rpx;
  margin: 0 15rpx;
}

.chapter-title {
  font-size: 28rpx;
}

.content-area {
  width: 100%;
  height: 100vh;
  padding: 40rpx;
  box-sizing: border-box;
}

.chapter-content {
  line-height: 2;
  padding-bottom: 200rpx;
}

.chapter-name {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  text-align: center;
  margin-bottom: 60rpx;
}

.content-text {
  display: block;
  text-indent: 2em;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: rgba(0, 0, 0, 0.8);
  padding: 20rpx 30rpx;
  z-index: 100;
}

.page-control {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.page-btn {
  padding: 15rpx 30rpx;
  background-color: #3cc51f;
  color: #fff;
  border-radius: 30rpx;
  font-size: 26rpx;
  border: none;

  &[disabled] {
    background-color: #666;
    color: #999;
  }
}

.page-info {
  font-size: 28rpx;
  color: #fff;
}

.progress-bar {
  padding: 0 20rpx;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.catalog-panel,
.settings-panel {
  width: 80%;
  max-height: 70%;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #eee;
}

.panel-title {
  font-size: 32rpx;
  font-weight: bold;
}

.close-btn {
  font-size: 48rpx;
  color: #999;
}

.catalog-list {
  max-height: 600rpx;
}

.catalog-item {
  padding: 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
  font-size: 28rpx;

  &.active {
    background-color: #f0f9ff;
    color: #3cc51f;
  }
}

.settings-content {
  padding: 30rpx;
}

.setting-item {
  margin-bottom: 40rpx;
}

.setting-label {
  display: block;
  font-size: 28rpx;
  margin-bottom: 20rpx;
}

.font-size-btns,
.theme-btns {
  display: flex;
  justify-content: space-between;
}

.size-btn,
.theme-btn {
  flex: 1;
  margin: 0 10rpx;
  padding: 20rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  font-size: 26rpx;
  border: none;

  &.active {
    background-color: #3cc51f;
    color: #fff;
  }

  &:first-child {
    margin-left: 0;
  }

  &:last-child {
    margin-right: 0;
  }
}
</style>
