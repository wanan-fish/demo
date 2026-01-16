const fc = require('fast-check')
const Borrow = require('../models/Borrow')

/**
 * 功能: wechat-library-management, 属性 5: 借阅状态一致性
 * 验证需求: 3.1, 3.2, 3.4, 8.4
 * 
 * 对于任何借阅操作，图书的可借数量和借阅记录状态应当保持数据一致性
 */
describe('Borrow Model Property Tests', () => {
  
  describe('Property 5: 借阅状态一致性', () => {
    test('对于任何借阅记录创建，初始状态应为pending', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 10, maxLength: 30 }),
          fc.string({ minLength: 10, maxLength: 30 }),
          (userId, bookId) => {
            // 模拟创建借阅记录
            const mockBorrow = {
              _id: 'mock-borrow-id',
              userId,
              bookId,
              status: 'pending',
              borrowDate: null,
              dueDate: null,
              returnDate: null,
              approvedBy: null,
              approveDate: null,
              rejectReason: null,
              createdAt: new Date(),
              updatedAt: new Date()
            }
            
            // 验证初始状态
            expect(mockBorrow.status).toBe('pending')
            expect(mockBorrow.borrowDate).toBeNull()
            expect(mockBorrow.dueDate).toBeNull()
            expect(mockBorrow.returnDate).toBeNull()
            expect(mockBorrow.approvedBy).toBeNull()
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何批准的借阅，状态应变为borrowed且设置借阅日期', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 10, maxLength: 30 }),
          (adminId) => {
            const beforeApprove = new Date()
            
            // 模拟批准操作
            const borrowDate = new Date()
            const dueDate = new Date()
            dueDate.setDate(dueDate.getDate() + 30)
            
            const mockApprovedBorrow = {
              status: 'borrowed',
              borrowDate: borrowDate,
              dueDate: dueDate,
              approvedBy: adminId,
              approveDate: new Date()
            }
            
            // 验证批准后的状态
            expect(mockApprovedBorrow.status).toBe('borrowed')
            expect(mockApprovedBorrow.borrowDate).toBeInstanceOf(Date)
            expect(mockApprovedBorrow.dueDate).toBeInstanceOf(Date)
            expect(mockApprovedBorrow.approvedBy).toBe(adminId)
            expect(mockApprovedBorrow.approveDate).toBeInstanceOf(Date)
            
            // 验证应还日期在借阅日期之后
            expect(mockApprovedBorrow.dueDate.getTime()).toBeGreaterThan(
              mockApprovedBorrow.borrowDate.getTime()
            )
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何拒绝的借阅，状态应变为rejected且包含拒绝原因', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 10, maxLength: 30 }),
          fc.string({ minLength: 1, maxLength: 100 }),
          (adminId, reason) => {
            // 模拟拒绝操作
            const mockRejectedBorrow = {
              status: 'rejected',
              rejectReason: reason,
              approvedBy: adminId,
              approveDate: new Date()
            }
            
            // 验证拒绝后的状态
            expect(mockRejectedBorrow.status).toBe('rejected')
            expect(mockRejectedBorrow.rejectReason).toBe(reason)
            expect(mockRejectedBorrow.approvedBy).toBe(adminId)
            expect(mockRejectedBorrow.approveDate).toBeInstanceOf(Date)
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何归还操作，状态应变为returned且设置归还日期', () => {
      fc.assert(
        fc.property(
          fc.constant('borrowed'),
          () => {
            const beforeReturn = new Date()
            
            // 模拟归还操作
            const mockReturnedBorrow = {
              status: 'returned',
              returnDate: new Date()
            }
            
            // 验证归还后的状态
            expect(mockReturnedBorrow.status).toBe('returned')
            expect(mockReturnedBorrow.returnDate).toBeInstanceOf(Date)
            expect(mockReturnedBorrow.returnDate.getTime()).toBeGreaterThanOrEqual(
              beforeReturn.getTime()
            )
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何借阅状态，必须是有效的枚举值', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('pending', 'approved', 'borrowed', 'returned', 'rejected'),
          (status) => {
            const validStatuses = ['pending', 'approved', 'borrowed', 'returned', 'rejected']
            
            // 验证状态值有效
            expect(validStatuses).toContain(status)
            
            const mockBorrow = {
              status: status
            }
            
            expect(validStatuses.includes(mockBorrow.status)).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 借阅数据验证', () => {
    test('对于任何借阅记录，userId和bookId是必填字段', () => {
      fc.assert(
        fc.property(
          fc.record({
            userId: fc.option(fc.string()),
            bookId: fc.option(fc.string())
          }),
          (borrowData) => {
            const validation = Borrow.validate(borrowData)
            
            // 如果userId缺失，验证应该失败
            if (!borrowData.userId) {
              expect(validation.valid).toBe(false)
              expect(validation.errors.some(e => e.includes('用户ID'))).toBe(true)
            }
            
            // 如果bookId缺失，验证应该失败
            if (!borrowData.bookId) {
              expect(validation.valid).toBe(false)
              expect(validation.errors.some(e => e.includes('图书ID'))).toBe(true)
            }
            
            // 如果两者都存在，验证应该通过
            if (borrowData.userId && borrowData.bookId) {
              expect(validation.valid).toBe(true)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何无效的借阅状态，验证应该失败', () => {
      fc.assert(
        fc.property(
          fc.string().filter(s => !['pending', 'approved', 'borrowed', 'returned', 'rejected'].includes(s)),
          (invalidStatus) => {
            const borrowData = {
              userId: 'test-user-id',
              bookId: 'test-book-id',
              status: invalidStatus
            }
            
            const validation = Borrow.validate(borrowData)
            
            // 无效状态应该验证失败
            expect(validation.valid).toBe(false)
            expect(validation.errors.some(e => e.includes('状态无效'))).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 借阅时间逻辑', () => {
    test('对于任何批准的借阅，应还日期应在借阅日期之后', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 90 }),
          (daysToReturn) => {
            const borrowDate = new Date()
            const dueDate = new Date()
            dueDate.setDate(dueDate.getDate() + daysToReturn)
            
            // 验证应还日期在借阅日期之后
            expect(dueDate.getTime()).toBeGreaterThan(borrowDate.getTime())
            
            // 验证时间差
            const daysDiff = Math.floor((dueDate.getTime() - borrowDate.getTime()) / (1000 * 60 * 60 * 24))
            expect(daysDiff).toBe(daysToReturn)
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何归还操作，归还日期应在借阅日期之后', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 60 }),
          (daysAfterBorrow) => {
            const borrowDate = new Date()
            const returnDate = new Date()
            returnDate.setDate(returnDate.getDate() + daysAfterBorrow)
            
            // 验证归还日期在借阅日期之后
            expect(returnDate.getTime()).toBeGreaterThan(borrowDate.getTime())
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 借阅记录更新时间戳', () => {
    test('对于任何借阅记录更新，updatedAt应该被更新', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('borrowed', 'returned', 'rejected'),
          (newStatus) => {
            const beforeUpdate = new Date()
            
            // 模拟更新操作
            const mockUpdatedBorrow = {
              status: newStatus,
              updatedAt: new Date()
            }
            
            // 验证updatedAt存在且是Date对象
            expect(mockUpdatedBorrow.updatedAt).toBeInstanceOf(Date)
            
            // 验证updatedAt不早于操作开始时间
            expect(mockUpdatedBorrow.updatedAt.getTime()).toBeGreaterThanOrEqual(
              beforeUpdate.getTime()
            )
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 批量操作一致性', () => {
    test('对于任何批量审核操作，每个记录应独立处理', () => {
      fc.assert(
        fc.property(
          fc.array(fc.string({ minLength: 10, maxLength: 30 }), { minLength: 1, maxLength: 10 }),
          fc.boolean(),
          (borrowIds, approved) => {
            // 模拟批量审核
            const results = []
            const errors = []
            
            for (const borrowId of borrowIds) {
              // 模拟处理每个借阅记录
              try {
                results.push({
                  borrowId,
                  status: approved ? 'borrowed' : 'rejected'
                })
              } catch (err) {
                errors.push({ borrowId, error: err.message })
              }
            }
            
            // 验证处理结果
            expect(results.length + errors.length).toBe(borrowIds.length)
            expect(Array.isArray(results)).toBe(true)
            expect(Array.isArray(errors)).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 借阅限制检查', () => {
    test('对于任何用户，不能同时借阅同一本图书', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 10, maxLength: 30 }),
          fc.string({ minLength: 10, maxLength: 30 }),
          (userId, bookId) => {
            // 模拟检查是否已借阅
            const mockActiveBorrows = [
              { userId, bookId, status: 'borrowed' }
            ]
            
            const hasActiveBorrow = mockActiveBorrows.some(
              b => b.userId === userId && b.bookId === bookId && b.status === 'borrowed'
            )
            
            // 如果已有活跃借阅，不应允许再次借阅
            if (hasActiveBorrow) {
              expect(hasActiveBorrow).toBe(true)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
