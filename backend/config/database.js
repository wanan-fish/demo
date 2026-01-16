// uniCloud数据库配置
const db = uniCloud.database()

// 数据库集合引用
const collections = {
  users: db.collection('uni-id-users'),
  books: db.collection('books'),
  borrows: db.collection('borrows'),
  readingProgress: db.collection('reading_progress'),
  admins: db.collection('admins'),
  logs: db.collection('operation_logs')
}

// 数据库初始化
async function initDatabase() {
  try {
    // 创建索引
    await collections.books.createIndex({
      keys: { title: 1, author: 1, isbn: 1 }
    })
    
    await collections.borrows.createIndex({
      keys: { userId: 1, bookId: 1, status: 1 }
    })
    
    await collections.readingProgress.createIndex({
      keys: { userId: 1, bookId: 1 }
    })
    
    console.log('数据库初始化成功')
  } catch (error) {
    console.error('数据库初始化失败:', error)
  }
}

module.exports = {
  db,
  collections,
  initDatabase
}
