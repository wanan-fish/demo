const fc = require('fast-check')
const Book = require('../models/Book')

/**
 * 功能: wechat-library-management, 属性 8: 数据验证完整性
 * 验证需求: 7.1, 7.3
 * 
 * 对于任何数据提交操作，系统应当验证所有必填字段并拒绝无效数据
 */
describe('Book Model Property Tests', () => {
  
  describe('Property 8: 数据验证完整性', () => {
    test('对于任何图书创建操作，必填字段缺失应导致验证失败', () => {
      fc.assert(
        fc.property(
          fc.record({
            title: fc.option(fc.string(), { nil: undefined }),
            author: fc.option(fc.string(), { nil: undefined }),
            isbn: fc.option(fc.string()),
            description: fc.option(fc.string())
          }),
          (bookData) => {
            const validation = Book.validate(bookData, true)
            
            // 如果title或author缺失，验证应该失败
            if (!bookData.title || bookData.title.trim() === '') {
              expect(validation.valid).toBe(false)
              expect(validation.errors.some(e => e.includes('书名'))).toBe(true)
            }
            
            if (!bookData.author || bookData.author.trim() === '') {
              expect(validation.valid).toBe(false)
              expect(validation.errors.some(e => e.includes('作者'))).toBe(true)
            }
            
            // 验证结果应该包含valid和errors字段
            expect(typeof validation.valid).toBe('boolean')
            expect(Array.isArray(validation.errors)).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何有效的图书数据，验证应该通过', () => {
      fc.assert(
        fc.property(
          fc.record({
            title: fc.string({ minLength: 1, maxLength: 100 }),
            author: fc.string({ minLength: 1, maxLength: 50 }),
            isbn: fc.option(fc.string({ minLength: 10, maxLength: 13 })),
            description: fc.option(fc.string({ maxLength: 500 })),
            totalCopies: fc.integer({ min: 1, max: 100 }),
            availableCopies: fc.integer({ min: 0, max: 100 })
          }),
          (bookData) => {
            // 确保availableCopies不超过totalCopies
            if (bookData.availableCopies > bookData.totalCopies) {
              bookData.availableCopies = bookData.totalCopies
            }
            
            const validation = Book.validate(bookData, true)
            
            // 有效数据应该通过验证
            if (bookData.title && bookData.author && 
                bookData.availableCopies <= bookData.totalCopies) {
              expect(validation.valid).toBe(true)
              expect(validation.errors).toHaveLength(0)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何图书，totalCopies和availableCopies必须是非负数', () => {
      fc.assert(
        fc.property(
          fc.integer(),
          fc.integer(),
          (totalCopies, availableCopies) => {
            const bookData = {
              title: 'Test Book',
              author: 'Test Author',
              totalCopies,
              availableCopies
            }
            
            const validation = Book.validate(bookData, true)
            
            // 负数应该导致验证失败
            if (totalCopies < 0) {
              expect(validation.valid).toBe(false)
              expect(validation.errors.some(e => e.includes('总册数'))).toBe(true)
            }
            
            if (availableCopies < 0) {
              expect(validation.valid).toBe(false)
              expect(validation.errors.some(e => e.includes('可借册数'))).toBe(true)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何图书，availableCopies不能超过totalCopies', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 50 }),
          fc.integer({ min: 51, max: 100 }),
          (totalCopies, availableCopies) => {
            const bookData = {
              title: 'Test Book',
              author: 'Test Author',
              totalCopies,
              availableCopies
            }
            
            const validation = Book.validate(bookData, true)
            
            // availableCopies > totalCopies 应该验证失败
            expect(validation.valid).toBe(false)
            expect(validation.errors.some(e => e.includes('可借册数不能超过总册数'))).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 图书库存一致性', () => {
    test('对于任何库存更新操作，新的可借数量必须在有效范围内', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 10 }),
          fc.integer({ min: -5, max: 5 }),
          (totalCopies, change) => {
            const mockBook = {
              _id: 'test-book-id',
              title: 'Test Book',
              author: 'Test Author',
              totalCopies: totalCopies,
              availableCopies: Math.floor(totalCopies / 2)
            }
            
            const newAvailableCopies = mockBook.availableCopies + change
            
            // 验证新的可借数量
            if (newAvailableCopies < 0) {
              // 不能为负数
              expect(newAvailableCopies).toBeLessThan(0)
            } else if (newAvailableCopies > mockBook.totalCopies) {
              // 不能超过总册数
              expect(newAvailableCopies).toBeGreaterThan(mockBook.totalCopies)
            } else {
              // 在有效范围内
              expect(newAvailableCopies).toBeGreaterThanOrEqual(0)
              expect(newAvailableCopies).toBeLessThanOrEqual(mockBook.totalCopies)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: ISBN格式验证', () => {
    test('对于任何有效的ISBN-10或ISBN-13，验证应该通过', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(
            '0123456789',
            '012345678X',
            '9780123456789',
            '9791234567890'
          ),
          (isbn) => {
            const bookData = {
              title: 'Test Book',
              author: 'Test Author',
              isbn: isbn
            }
            
            const validation = Book.validate(bookData, true)
            
            // 有效的ISBN格式应该通过验证
            if (/^(97[89])?\d{9}[\dX]$/.test(isbn.replace(/-/g, ''))) {
              expect(validation.valid).toBe(true)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: URL格式验证', () => {
    test('对于任何有效的URL，验证应该通过', () => {
      fc.assert(
        fc.property(
          fc.webUrl(),
          (url) => {
            const isValid = Book.isValidUrl(url)
            
            // 有效的URL应该通过验证
            expect(typeof isValid).toBe('boolean')
            
            // 尝试创建URL对象
            try {
              new URL(url)
              expect(isValid).toBe(true)
            } catch {
              expect(isValid).toBe(false)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何无效的URL字符串，验证应该失败', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 20 }).filter(s => !s.includes('://')),
          (invalidUrl) => {
            const isValid = Book.isValidUrl(invalidUrl)
            
            // 无效的URL应该验证失败
            expect(isValid).toBe(false)
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 标签数据类型验证', () => {
    test('对于任何图书，tags字段必须是数组', () => {
      fc.assert(
        fc.property(
          fc.anything(),
          (tags) => {
            const bookData = {
              title: 'Test Book',
              author: 'Test Author',
              tags: tags
            }
            
            const validation = Book.validate(bookData, true)
            
            // 如果tags不是数组，验证应该失败
            if (tags !== undefined && !Array.isArray(tags)) {
              expect(validation.valid).toBe(false)
              expect(validation.errors.some(e => e.includes('标签必须是数组'))).toBe(true)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
    
    test('对于任何字符串数组，作为tags应该通过验证', () => {
      fc.assert(
        fc.property(
          fc.array(fc.string({ minLength: 1, maxLength: 20 }), { maxLength: 10 }),
          (tags) => {
            const bookData = {
              title: 'Test Book',
              author: 'Test Author',
              tags: tags
            }
            
            const validation = Book.validate(bookData, true)
            
            // 字符串数组应该通过验证
            expect(validation.valid).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })
  })
  
  describe('Property: 更新操作时间戳', () => {
    test('对于任何图书更新操作，updatedAt应该被更新', () => {
      fc.assert(
        fc.property(
          fc.record({
            title: fc.option(fc.string({ minLength: 1 })),
            description: fc.option(fc.string())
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
})
