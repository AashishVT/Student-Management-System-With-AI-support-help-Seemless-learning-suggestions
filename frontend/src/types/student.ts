export interface Student {
  id: string
  firstName: string
  lastName: string
  email: string
  gpa: number
  enrollmentDate: string
  status: 'active' | 'inactive' | 'graduated'
  courses: string[]
  profileImage?: string
  lastActivity?: string
  totalCredits: number
  graduationDate?: string
}

export interface StudentFormData {
  firstName: string
  lastName: string
  email: string
  gpa: number
  status: 'active' | 'inactive' | 'graduated'
  courses: string[]
  profileImage?: File
}

export interface StudentFilters {
  status?: string
  course?: string
  gpaRange?: [number, number]
  search?: string
}