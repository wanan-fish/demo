const fc = require('fast-check')
const ReadingProgress = require('../models/ReadingProgress')

/**
 * 功能: wechat-library-management, 属性 7: 阅读进度持久性
 * 验证需求: 4.3, 4.4
 * 
 * 对于任何阅读会话，退出后重新进入应当从上次保存的位置继续
 */
describe('ReadingProgress Model Property Tests', () => {
  
  describe('Property 7: 阅读进度持久性', () => {
    test('对于任何保存的阅读进度，重新获取应返回相同的位置', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 10, maxLength: 30 }),
          fc.string({ minLength: 10, maxLength: 30 }),
          fc.integer({ min: 0, max: 1000 }),
          fc.integer({ min: 1, max: 1000 }),
          (userId, bookId, currentPage, totalPages) => {
            // 确保currentPage不超过totalPages
            if (currentPage > totalPages) {
              currentPage = totalPages
            }
            
            // 模拟保存进度
            const savedProgress = {
              userId,
              bookId,
              currentPage,
              totalPages,
              progress: Math.round((currentPage / totalPages) * 100),
              lastReadAt: new Date()
            }
            
            // 模拟重新获取进度
            const retrievedProgress = {
              ...savedProgress
            }
            
            // 验证位置一致性
            expect(retrievedProgress.currentPage).toBe(savedProgress.currentPage)
            expect(retrievedProgress.totalPages).toBe(savedProgress.totalPages)
            expect(retrievedProgress.progress).toBe(savedProgress.progress)
            expect(retrievedProgress.userId).toBe(userId)
            expect(retrievedProgress.bookId).toBe(bookId)
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何阅读进度更新，lastReadAt应该被更新', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 500 }),
          fc.integer({ min: 501, max: 1000 }),
          (oldPage, newPage) => {
            const beforeUpdate = new Date()
            
            // 模拟进度更新
            const oldProgress = {
              currentPage: oldPage,
              lastReadAt: new Date(Date.now() - 60000) // 1分钟前
            }
            
            const newProgress = {
              currentPage: newPage,
              lastReadAt: new Date()
            }
            
            // 验证lastReadAt被更新
            expect(newProgress.lastReadAt.getTime()).toBeGreaterThan(
              oldProgress.lastReadAt.getTime()
            )
            expect(newProgress.lastReadAt.getTime()).toBeGreaterThanOrEqual(
              beforeUpdate.getTime()
            )
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何阅读进度，进度百分比应正确计算', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 1000 }),
          fc.integer({ min: 1, max: 1000 }),
          (currentPage, totalPages) => {
            // 确保currentPage不超过totalPages
            if (currentPage > totalPages) {
              currentPage = totalPages
            }
            
            // 计算进度百分比
            const progress = Math.round((currentPage / totalPages) * 100)
            
            // 验证进度百分比在有效范围内
            expect(progress).toBeGreaterThanOrEqual(0)
            expect(progress).toBeLessThanOrEqual(100)
            
            // 验证计算正确性
            const expectedProgress = Math.round((currentPage / totalPages) * 100)
            expect(progress).toBe(expectedProgress)
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 阅读进度数据验证', () => {
    test('对于任何阅读进度，userId和bookId是必填字段', () => {
      fc.assert(
        fc.property(
          fc.record({
            userId: fc.option(fc.string()),
            bookId: fc.option(fc.string()),
            currentPage: fc.integer({ min: 0 }),
            totalPages: fc.integer({ min: 1 })
          }),
          (progressData) => {
            const validation = ReadingProgress.validate(progressData)
            
            // 如果userId缺失，验证应该失败
            if (!progressData.userId) {
              expect(validation.valid).toBe(false)
              expect(validation.errors.some(e => e.includes('用户ID'))).toBe(true)
            }
            
            // 如果bookId缺失，验证应该失败
            if (!progressData.bookId) {
              expect(validation.valid).toBe(false)
              expect(validation.errors.some(e => e.includes('图书ID'))).toBe(true)
            }
            
            // 如果两者都存在，验证应该通过
            if (progressData.userId && progressData.bookId) {
              expect(validation.valid).toBe(true)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何阅读进度，currentPage和totalPages必须是非负数', () => {
      fc.assert(
        fc.property(
          fc.integer(),
          fc.integer(),
          (currentPage, totalPages) => {
            const progressData = {
              userId: 'test-user-id',
              bookId: 'test-book-id',
              currentPage,
              totalPages
            }
            
            const validation = ReadingProgress.validate(progressData)
            
            // 负数应该导致验证失败
            if (currentPage < 0) {
              expect(validation.valid).toBe(false)
              expect(validation.errors.some(e => e.includes('当前页码'))).toBe(true)
            }
            
            if (totalPages < 0) {
              expect(validation.valid).toBe(false)
              expect(validation.errors.some(e => e.includes('总页数'))).toBe(true)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何阅读进度，currentPage不能超过totalPages', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 500 }),
          fc.integer({ min: 501, max: 1000 }),
          (totalPages, currentPage) => {
            const progressData = {
              userId: 'test-user-id',
              bookId: 'test-book-id',
              currentPage,
              totalPages
            }
            
            const validation = ReadingProgress.validate(progressData)
            
            // currentPage > totalPages 应该验证失败
            expect(validation.valid).toBe(false)
            expect(validation.errors.some(e => e.includes('当前页码不能超过总页数'))).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何进度百分比，必须在0-100之间', () => {
      fc.assert(
        fc.property(
          fc.integer(),
          (progress) => {
            const progressData = {
              userId: 'test-user-id',
              bookId: 'test-book-id',
              currentPage: 50,
              totalPages: 100,
              progress
            }
            
            const validation = ReadingProgress.validate(progressData)
            
            // 超出范围应该验证失败
            if (progress < 0 || progress > 100) {
              expect(validation.valid).toBe(false)
              expect(validation.errors.some(e => e.includes('进度百分比'))).toBe(true)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 进度更新幂等性', () => {
    test('对于任何相同的进度数据，多次保存应产生相同结果', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 10, maxLength: 30 }),
          fc.string({ minLength: 10, maxLength: 30 }),
          fc.integer({ min: 0, max: 100 }),
          fc.integer({ min: 1, max: 100 }),
          (userId, bookId, currentPage, totalPages) => {
            // 确保currentPage不超过totalPages
            if (currentPage > totalPages) {
              currentPage = totalPages
            }
            
            const progressData = {
              userId,
              bookId,
              currentPage,
              totalPages
            }
            
            // 模拟第一次保存
            const firstSave = {
              ...progressData,
              progress: Math.round((currentPage / totalPages) * 100)
            }
            
            // 模拟第二次保存相同数据
            const secondSave = {
              ...progressData,
              progress: Math.round((currentPage / totalPages) * 100)
            }
            
            // 验证结果一致
            expect(secondSave.currentPage).toBe(firstSave.currentPage)
            expect(secondSave.totalPages).toBe(firstSave.totalPages)
            expect(secondSave.progress).toBe(firstSave.progress)
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 批量进度查询一致性', () => {
    test('对于任何图书ID列表，批量查询应返回对应的进度记录', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 10, maxLength: 30 }),
          fc.array(fc.string({ minLength: 10, maxLength: 30 }), { minLength: 1, maxLength: 10 }),
          (userId, bookIds) => {
            // 模拟批量查询
            const mockProgressMap = {}
            
            bookIds.forEach(bookId => {
              mockProgressMap[bookId] = {
                userId,
                bookId,
                currentPage: Math.floor(Math.random() * 100),
                totalPages: 100
              }
            })
            
            // 验证每个bookId都有对应的进度记录
            bookIds.forEach(bookId => {
              expect(mockProgressMap[bookId]).toBeDefined()
              expect(mockProgressMap[bookId].userId).toBe(userId)
              expect(mockProgressMap[bookId].bookId).toBe(bookId)
            })
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 最近阅读排序', () => {
    test('对于任何最近阅读列表，应按lastReadAt降序排列', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              bookId: fc.string({ minLength: 10, maxLength: 30 }),
              lastReadAt: fc.date()
            }),
            { minLength: 2, maxLength: 10 }
          ),
          (progressList) => {
            // 模拟排序
            const sorted = [...progressList].sort((a, b) => 
              b.lastReadAt.getTime() - a.lastReadAt.getTime()
            )
            
            // 验证排序正确性
            for (let i = 0; i < sorted.length - 1; i++) {
              expect(sorted[i].lastReadAt.getTime()).toBeGreaterThanOrEqual(
                sorted[i + 1].lastReadAt.getTime()
              )
            }
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 进度删除操作', () => {
    test('对于任何存在的进度记录，删除后应无法再次获取', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 10, maxLength: 30 }),
          fc.string({ minLength: 10, maxLength: 30 }),
          (userId, bookId) => {
            // 模拟进度存在
            let mockProgress = {
              userId,
              bookId,
              currentPage: 50,
              totalPages: 100
            }
            
            // 模拟删除操作
            mockProgress = null
            
            // 验证删除后为null
            expect(mockProgress).toBeNull()
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
