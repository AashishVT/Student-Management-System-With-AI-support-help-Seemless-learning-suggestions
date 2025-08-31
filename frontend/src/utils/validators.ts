import * as Yup from 'yup'

// Common validation schemas
export const emailSchema = Yup.string()
  .email('Invalid email format')
  .required('Email is required')

export const gpaSchema = Yup.number()
  .min(0, 'GPA must be between 0.0 and 4.0')
  .max(4, 'GPA must be between 0.0 and 4.0')
  .required('GPA is required')

export const nameSchema = Yup.string()
  .min(2, 'Name must be at least 2 characters')
  .max(50, 'Name must be less than 50 characters')
  .required('Name is required')

// Student validation schema
export const studentValidationSchema = Yup.object({
  firstName: nameSchema,
  lastName: nameSchema,
  email: emailSchema,
  gpa: gpaSchema,
  status: Yup.string()
    .oneOf(['active', 'inactive', 'graduated'], 'Invalid status')
    .required('Status is required'),
  courses: Yup.array().of(Yup.string()).default([])
})

// Course validation schema
export const courseValidationSchema = Yup.object({
  name: Yup.string()
    .min(3, 'Course name must be at least 3 characters')
    .max(100, 'Course name must be less than 100 characters')
    .required('Course name is required'),
  code: Yup.string()
    .matches(/^[A-Z]{2,4} \d{3}$/, 'Course code must be in format "CS 101"')
    .required('Course code is required'),
  description: Yup.string()
    .max(500, 'Description must be less than 500 characters'),
  credits: Yup.number()
    .min(1, 'Credits must be at least 1')
    .max(6, 'Credits must be 6 or less')
    .required('Credits is required'),
  instructor: nameSchema,
  semester: Yup.string()
    .required('Semester is required'),
  maxCapacity: Yup.number()
    .min(1, 'Capacity must be at least 1')
    .max(200, 'Capacity must be 200 or less')
    .required('Max capacity is required')
})

// Utility validation functions
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validateGPA(gpa: number): boolean {
  return typeof gpa === 'number' && gpa >= 0 && gpa <= 4
}

export function validateCourseCode(code: string): boolean {
  const codeRegex = /^[A-Z]{2,4} \d{3}$/
  return codeRegex.test(code)
}

/**
 * Sanitize user input to prevent XSS and other injection attacks.
 * Basic sanitization - in production, use a proper sanitization library.
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .trim()
    .slice(0, 1000) // Limit length
}