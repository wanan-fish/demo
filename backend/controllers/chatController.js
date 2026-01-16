const Book = require('../models/Book')

/**
 * 智能对话控制器
 * 实现图书查询和问答功能
 */
class ChatController {
  /**
   * 处理用户消息
   * 识别意图并返回相应回复
   */
  async handleMessage(req, res, next) {
    try {
      const { message, userId } = req.body

      if (!message || !message.trim()) {
        return res.status(400).json({
          success: false,
          code: 400,
          message: '消息不能为空',
          data: null,
          timestamp: new Date().toISOString()
        })
      }

      // 简单的意图识别
      const intent = this.detectIntent(message)
      let reply = ''
      let data = null

      switch (intent.type) {
        case 'search_book':
          // 图书搜索
          const searchResults = await Book.search({
            keyword: intent.keyword,
            limit: 5
          })
          reply = this.generateSearchReply(searchResults, intent.keyword)
          data = { books: searchResults, type: 'book_list' }
          break

        case 'recommend':
          // 推荐图书
          reply = '我为您推荐以下图书，您可以在首页查看更多个性化推荐。'
          data = { type: 'recommend_prompt' }
          break

        case 'borrow_help':
          // 借阅帮助
          reply = '借阅图书很简单：\n1. 在首页或搜索页找到您想借的图书\n2. 点击"借阅"按钮提交申请\n3. 等待管理员审核\n4. 审核通过后即可在线阅读\n\n每位用户最多可同时借阅5本图书。'
          data = { type: 'help' }
          break

        case 'return_help':
          // 归还帮助
          reply = '归还图书步骤：\n1. 进入"我的借阅"页面\n2. 找到要归还的图书\n3. 点击"归还"按钮\n4. 确认归还即可\n\n请在到期日前归还图书哦！'
          data = { type: 'help' }
          break

        case 'greeting':
          // 问候
          reply = '您好！我是图书馆智能助手，可以帮您：\n📚 搜索图书\n💡 推荐好书\n❓ 解答借阅问题\n\n请问有什么可以帮您的吗？'
          data = { type: 'greeting' }
          break

        default:
          // 默认回复
          reply = '抱歉，我还不太理解您的问题。您可以：\n• 搜索图书：如"推荐科幻小说"\n• 询问借阅：如"如何借书"\n• 询问归还：如"怎么还书"\n\n或者直接告诉我书名，我帮您查找！'
          data = { type: 'fallback' }
      }

      res.json({
        success: true,
        code: 200,
        message: '处理成功',
        data: {
          reply,
          intent: intent.type,
          ...data
        },
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * 检测用户意图
   */
  detectIntent(message) {
    const msg = message.toLowerCase().trim()

    // 问候语
    if (/^(你好|您好|hi|hello|嗨)/.test(msg)) {
      return { type: 'greeting' }
    }

    // 图书搜索
    if (/(搜索|查找|找|有没有|推荐.*书|.*小说|.*书籍)/.test(msg)) {
      // 提取关键词
      const keyword = msg
        .replace(/(搜索|查找|找|有没有|推荐|书|小说|书籍)/g, '')
        .trim()
      return { type: 'search_book', keyword: keyword || msg }
    }

    // 推荐请求
    if (/(推荐|介绍|好书|什么书)/.test(msg)) {
      return { type: 'recommend' }
    }

    // 借阅帮助
    if (/(怎么借|如何借|借书|借阅)/.test(msg)) {
      return { type: 'borrow_help' }
    }

    // 归还帮助
    if (/(怎么还|如何还|还书|归还)/.test(msg)) {
      return { type: 'return_help' }
    }

    // 默认当作搜索
    return { type: 'search_book', keyword: msg }
  }

  /**
   * 生成搜索结果回复
   */
  generateSearchReply(books, keyword) {
    if (books.length === 0) {
      return `抱歉，没有找到与"${keyword}"相关的图书。您可以：\n• 尝试其他关键词\n• 浏览热门图书\n• 查看推荐列表`
    }

    if (books.length === 1) {
      return `为您找到1本相关图书：《${books[0].title}》，点击下方查看详情。`
    }

    return `为您找到${books.length}本相关图书，点击下方查看详情。`
  }

  /**
   * 获取对话历史（可选功能）
   */
  async getChatHistory(req, res, next) {
    try {
      const { userId } = req.params
      const { limit = 20 } = req.query

      // TODO: 实现对话历史存储和查询
      // 当前返回空数组
      res.json({
        success: true,
        code: 200,
        message: '获取对话历史成功',
        data: {
          messages: [],
          total: 0
        },
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = new ChatController()
