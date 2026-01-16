<template>
  <view class="container">
    <!-- 消息列表 -->
    <scroll-view 
      class="message-list" 
      scroll-y 
      :scroll-into-view="scrollIntoView"
      scroll-with-animation
    >
      <view 
        v-for="(msg, index) in messages" 
        :key="index"
        :id="`msg-${index}`"
        class="message-item"
      >
        <view v-if="msg.type === 'bot'" class="message bot">
          <view class="avatar">🤖</view>
          <view class="bubble bot-bubble">
            <text class="message-text">{{ msg.content }}</text>
            <!-- 如果有图书列表 -->
            <view v-if="msg.books && msg.books.length" class="book-list">
              <view 
                v-for="book in msg.books" 
                :key="book._id"
                class="book-card"
                @click="goToDetail(book._id)"
              >
                <image :src="book.coverUrl || '/static/default-book.png'" class="book-cover" mode="aspectFill"></image>
                <view class="book-info">
                  <text class="book-title">{{ book.title }}</text>
                  <text class="book-author">{{ book.author }}</text>
                </view>
              </view>
            </view>
          </view>
        </view>
        <view v-else class="message user">
          <view class="bubble user-bubble">
            <text class="message-text">{{ msg.content }}</text>
          </view>
          <view class="avatar">👤</view>
        </view>
      </view>
      
      <!-- 加载状态 -->
      <view v-if="loading" class="message-item">
        <view class="message bot">
          <view class="avatar">🤖</view>
          <view class="bubble bot-bubble">
            <text class="typing">正在输入...</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 快捷问题 -->
    <view v-if="showQuickQuestions" class="quick-questions">
      <view class="quick-title">💡 快捷问题</view>
      <view class="quick-list">
        <view 
          v-for="question in quickQuestions" 
          :key="question"
          class="quick-item"
          @click="sendQuickQuestion(question)"
        >
          <text>{{ question }}</text>
        </view>
      </view>
    </view>

    <!-- 输入框 -->
    <view class="input-bar">
      <input 
        class="message-input" 
        v-model="inputText" 
        placeholder="输入消息..."
        @confirm="sendMessage"
        :disabled="loading"
      />
      <button 
        class="send-btn" 
        @click="sendMessage"
        :disabled="!inputText.trim() || loading"
      >
        发送
      </button>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { sendChatMessage } from '@/utils/api'

export default {
  data() {
    return {
      messages: [],
      inputText: '',
      loading: false,
      scrollIntoView: '',
      quickQuestions: [
        '推荐一些编程书籍',
        '如何借书？',
        '怎么还书？',
        '搜索人工智能相关的书'
      ],
      showQuickQuestions: true
    }
  },
  computed: {
    ...mapGetters('user', ['isLoggedIn', 'userInfo'])
  },
  onLoad() {
    // 添加欢迎消息
    this.messages.push({
      type: 'bot',
      content: '您好！我是图书管理智能助手，可以帮您：\n📚 搜索图书\n💡 推荐好书\n❓ 解答借阅问题\n\n请问有什么可以帮您的吗？'
    })
  },
  methods: {
    async sendMessage() {
      const text = this.inputText.trim()
      if (!text || this.loading) {
        return
      }

      // 添加用户消息
      this.messages.push({
        type: 'user',
        content: text
      })
      
      this.inputText = ''
      this.showQuickQuestions = false
      this.scrollToBottom()

      // 发送到后端
      this.loading = true
      try {
        const response = await sendChatMessage({
          message: text,
          userId: this.userInfo?._id || 'guest'
        })

        // 添加机器人回复
        const botMessage = {
          type: 'bot',
          content: response.reply
        }

        // 如果有图书列表
        if (response.books && response.books.length) {
          botMessage.books = response.books
        }

        this.messages.push(botMessage)
        this.scrollToBottom()
      } catch (error) {
        console.error('发送消息失败:', error)
        this.messages.push({
          type: 'bot',
          content: '抱歉，我遇到了一些问题，请稍后再试。'
        })
      } finally {
        this.loading = false
        this.scrollToBottom()
      }
    },

    sendQuickQuestion(question) {
      this.inputText = question
      this.sendMessage()
    },

    scrollToBottom() {
      this.$nextTick(() => {
        this.scrollIntoView = `msg-${this.messages.length - 1}`
      })
    },

    goToDetail(bookId) {
      uni.navigateTo({
        url: `/pages/book-detail/book-detail?id=${bookId}`
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f8f8f8;
}

.message-list {
  flex: 1;
  padding: 20rpx;
  overflow-y: auto;
}

.message-item {
  margin-bottom: 30rpx;
}

.message {
  display: flex;
  align-items: flex-start;

  &.bot {
    justify-content: flex-start;
  }

  &.user {
    justify-content: flex-end;
  }
}

.avatar {
  width: 70rpx;
  height: 70rpx;
  border-radius: 50%;
  background-color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  flex-shrink: 0;
}

.bubble {
  max-width: 500rpx;
  padding: 20rpx 25rpx;
  border-radius: 16rpx;
  margin: 0 15rpx;
}

.bot-bubble {
  background-color: #fff;
  border-top-left-radius: 4rpx;
}

.user-bubble {
  background-color: #3cc51f;
  color: #fff;
  border-top-right-radius: 4rpx;
}

.message-text {
  font-size: 28rpx;
  line-height: 1.6;
  word-wrap: break-word;
  white-space: pre-wrap;
}

.typing {
  font-size: 28rpx;
  color: #999;
}

.book-list {
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid #f5f5f5;
}

.book-card {
  display: flex;
  padding: 15rpx;
  margin-bottom: 15rpx;
  background-color: #f8f8f8;
  border-radius: 12rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.book-cover {
  width: 80rpx;
  height: 110rpx;
  border-radius: 6rpx;
  margin-right: 15rpx;
}

.book-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.book-title {
  font-size: 26rpx;
  font-weight: bold;
  margin-bottom: 8rpx;
  color: #333;
}

.book-author {
  font-size: 24rpx;
  color: #999;
}

.quick-questions {
  padding: 20rpx;
  background-color: #fff;
  border-top: 1rpx solid #eee;
}

.quick-title {
  font-size: 26rpx;
  color: #999;
  margin-bottom: 15rpx;
}

.quick-list {
  display: flex;
  flex-wrap: wrap;
}

.quick-item {
  padding: 15rpx 25rpx;
  margin: 0 15rpx 15rpx 0;
  background-color: #f5f5f5;
  border-radius: 30rpx;
  font-size: 26rpx;
  color: #666;
}

.input-bar {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background-color: #fff;
  border-top: 1rpx solid #eee;
}

.message-input {
  flex: 1;
  padding: 20rpx 25rpx;
  background-color: #f5f5f5;
  border-radius: 30rpx;
  font-size: 28rpx;
}

.send-btn {
  margin-left: 20rpx;
  padding: 20rpx 40rpx;
  background-color: #3cc51f;
  color: #fff;
  border-radius: 30rpx;
  font-size: 28rpx;
  border: none;

  &[disabled] {
    background-color: #ccc;
    color: #999;
  }
}
</style>
