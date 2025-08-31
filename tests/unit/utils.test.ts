import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { debounce, throttle } from '../../frontend/src/utils/debounce'
import { validateEmail, validateGPA, sanitizeInput } from '../../frontend/src/utils/validators'
import { formatGPA, formatDate, formatRelativeTime } from '../../frontend/src/utils/formatters'

describe('Utility Functions', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('debounce', () => {
    it('should delay function execution', () => {
      const mockFn = vi.fn()
      const debouncedFn = debounce(mockFn, 100)

      debouncedFn('test')
      expect(mockFn).not.toHaveBeenCalled()

      vi.advanceTimersByTime(100)
      expect(mockFn).toHaveBeenCalledWith('test')
    })

    it('should cancel previous calls', () => {
      const mockFn = vi.fn()
      const debouncedFn = debounce(mockFn, 100)

      debouncedFn('first')
      debouncedFn('second')
      
      vi.advanceTimersByTime(100)
      expect(mockFn).toHaveBeenCalledTimes(1)
      expect(mockFn).toHaveBeenCalledWith('second')
    })
  })

  describe('throttle', () => {
    it('should limit function calls', () => {
      const mockFn = vi.fn()
      const throttledFn = throttle(mockFn, 100)

      throttledFn('first')
      throttledFn('second')
      throttledFn('third')

      expect(mockFn).toHaveBeenCalledTimes(1)
      expect(mockFn).toHaveBeenCalledWith('first')
    })
  })

  describe('validators', () => {
    describe('validateEmail', () => {
      it('should validate correct email formats', () => {
        expect(validateEmail('test@example.com')).toBe(true)
        expect(validateEmail('user.name@domain.co.uk')).toBe(true)
      })

      it('should reject invalid email formats', () => {
        expect(validateEmail('invalid-email')).toBe(false)
        expect(validateEmail('test@')).toBe(false)
        expect(validateEmail('@domain.com')).toBe(false)
      })
    })

    describe('validateGPA', () => {
      it('should validate GPA range', () => {
        expect(validateGPA(3.5)).toBe(true)
        expect(validateGPA(0)).toBe(true)
        expect(validateGPA(4)).toBe(true)
      })

      it('should reject invalid GPA values', () => {
        expect(validateGPA(-1)).toBe(false)
        expect(validateGPA(5)).toBe(false)
        expect(validateGPA(NaN)).toBe(false)
      })
    })

    describe('sanitizeInput', () => {
      it('should remove HTML tags', () => {
        expect(sanitizeInput('<script>alert("xss")</script>hello')).toBe('alert("xss")hello')
        expect(sanitizeInput('Hello <b>world</b>')).toBe('Hello world')
      })

      it('should trim whitespace', () => {
        expect(sanitizeInput('  hello world  ')).toBe('hello world')
      })
    })
  })

  describe('formatters', () => {
    describe('formatGPA', () => {
      it('should format GPA to 2 decimal places', () => {
        expect(formatGPA(3.456)).toBe('3.46')
        expect(formatGPA(4)).toBe('4.00')
      })
    })

    describe('formatDate', () => {
      it('should format dates correctly', () => {
        const date = new Date('2024-01-15')
        expect(formatDate(date, 'short')).toMatch(/1\/15\/2024|15\/1\/2024/)
      })
    })

    describe('formatRelativeTime', () => {
      it('should format relative time correctly', () => {
        const now = new Date()
        const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
        
        expect(formatRelativeTime(oneHourAgo)).toBe('1 hour ago')
      })
    })
  })
})