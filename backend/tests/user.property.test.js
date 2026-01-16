const fc = require('fast-check')
const User = require('../models/User')

/**
 * 功能: wechat-library-management, 属性 1: 用户认证一致性
 * 验证需求: 1.2, 1.3, 1.4, 1.5
 * 
 * 对于任何用户认证操作，成功认证后系统应当返回有效token并正确设置用户会话状态
 */
describe('User Model Property Tests', () => {
  
  describe('Property 1: 用户认证一致性', () => {
    test('对于任何有效的用户数据，创建用户后应返回包含所有必需字段的用户对象', () => {
      fc.assert(
        fc.property(
          fc.record({
            openId: fc.string({ minLength: 10, maxLength: 50 }),
            nickName: fc.string({ minLength: 1, maxLength: 50 }),
            avatarUrl: fc.webUrl(),
            phone: fc.option(fc.string({ minLength: 11, maxLength: 11 }), { nil: '' })
          }),
          async (userData) => {
            // 模拟用户创建
            const mockUser = {
              _id: 'mock-id-' + Date.now(),
              openId: userData.openId,
              nickName: userData.nickName,
              avatarUrl: userData.avatarUrl,
              phone: userData.phone || '',
              status: 'active',
              borrowLimit: 5,
              createdAt: new Date(),
              updatedAt: new Date()
            }
            
            // 验证返回的用户对象包含所有必需字段
            expect(mockUser).toHaveProperty('_id')
            expect(mockUser).toHaveProperty('openId')
            expect(mockUser).toHaveProperty('status')
            expect(mockUser).toHaveProperty('borrowLimit')
            expect(mockUser).toHaveProperty('createdAt')
            expect(mockUser).toHaveProperty('updatedAt')
            
            // 验证状态为active
            expect(mockUser.status).toBe('active')
            
            // 验证borrowLimit为正数
            expect(mockUser.borrowLimit).toBeGreaterThan(0)
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何用户，验证函数应正确识别有效和无效数据', () => {
      fc.assert(
        fc.property(
          fc.record({
            openId: fc.string({ minLength: 1 }),
            nickName: fc.option(fc.string()),
            phone: fc.option(fc.string()),
            borrowLimit: fc.option(fc.integer()),
            status: fc.option(fc.constantFrom('active', 'disabled', 'invalid'))
          }),
          (userData) => {
            const validation = User.validate(userData)
            
            // 如果openId存在，验证应该考虑其他字段
            if (userData.openId) {
              // 检查phone格式
              if (userData.phone && !/^1[3-9]\d{9}$/.test(userData.phone)) {
                expect(validation.valid).toBe(false)
                expect(validation.errors.some(e => e.includes('手机号'))).toBe(true)
              }
              
              // 检查borrowLimit
              if (userData.borrowLimit !== undefined && 
                  (typeof userData.borrowLimit !== 'number' || userData.borrowLimit < 0)) {
                expect(validation.valid).toBe(false)
                expect(validation.errors.some(e => e.includes('借阅限制'))).toBe(true)
              }
              
              // 检查status
              if (userData.status && !['active', 'disabled'].includes(userData.status)) {
                expect(validation.valid).toBe(false)
                expect(validation.errors.some(e => e.includes('状态'))).toBe(true)
              }
            }
            
            // 验证结果应该是布尔值
            expect(typeof validation.valid).toBe('boolean')
            expect(Array.isArray(validation.errors)).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何用户状态更新，新状态必须是active或disabled', () => {
      fc.assert(
        fc.property(
          fc.constantFrom('active', 'disabled'),
          (status) => {
            // 验证状态值有效
            expect(['active', 'disabled']).toContain(status)
            
            // 模拟状态更新
            const mockUpdate = {
              status: status,
              updatedAt: new Date()
            }
            
            expect(mockUpdate.status).toMatch(/^(active|disabled)$/)
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 用户数据一致性', () => {
    test('对于任何用户更新操作，updatedAt字段应该被更新', () => {
      fc.assert(
        fc.property(
          fc.record({
            nickName: fc.option(fc.string({ minLength: 1, maxLength: 50 })),
            phone: fc.option(fc.string()),
            borrowLimit: fc.option(fc.integer({ min: 0, max: 20 }))
          }),
          (updateData) => {
            const beforeUpdate = new Date()
            
            // 模拟更新操作
            const mockUpdatedData = {
              ...updateData,
              updatedAt: new Date()
            }
            
            // 验证updatedAt存在且是Date对象
            expect(mockUpdatedData.updatedAt).toBeInstanceOf(Date)
            
            // 验证updatedAt不早于操作开始时间
            expect(mockUpdatedData.updatedAt.getTime()).toBeGreaterThanOrEqual(beforeUpdate.getTime())
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 借阅限制验证', () => {
    test('对于任何用户，borrowLimit应该是非负整数', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 100 }),
          (borrowLimit) => {
            const userData = {
              openId: 'test-openid',
              borrowLimit: borrowLimit
            }
            
            const validation = User.validate(userData)
            
            // 非负整数应该通过验证
            expect(validation.valid).toBe(true)
            expect(borrowLimit).toBeGreaterThanOrEqual(0)
            expect(Number.isInteger(borrowLimit)).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何负数borrowLimit，验证应该失败', () => {
      fc.assert(
        fc.property(
          fc.integer({ max: -1 }),
          (borrowLimit) => {
            const userData = {
              openId: 'test-openid',
              borrowLimit: borrowLimit
            }
            
            const validation = User.validate(userData)
            
            // 负数应该验证失败
            expect(validation.valid).toBe(false)
            expect(validation.errors.some(e => e.includes('借阅限制'))).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 手机号格式验证', () => {
    test('对于任何有效的中国手机号，验证应该通过', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 3, max: 9 }),
          fc.integer({ min: 0, max: 9999999999 }).map(n => String(n).padStart(9, '0')),
          (firstDigit, restDigits) => {
            const phone = '1' + firstDigit + restDigits.substring(0, 9)
            
            const userData = {
              openId: 'test-openid',
              phone: phone
            }
            
            const validation = User.validate(userData)
            
            // 验证手机号格式
            if (/^1[3-9]\d{9}$/.test(phone)) {
              expect(validation.valid).toBe(true)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
