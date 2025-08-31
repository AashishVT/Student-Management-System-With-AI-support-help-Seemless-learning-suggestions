export interface Course {
  id: string
  name: string
  code: string
  description: string
  credits: number
  instructor: string
  semester: string
  enrolledStudents: number
  maxCapacity: number
  schedule: {
    days: string[]
    time: string
    location: string
  }
  assignments: Assignment[]
  status: 'active' | 'completed' | 'upcoming'
}

export interface Assignment {
  id: string
  title: string
  description: string
  dueDate: string
  points: number
  submissions: number
  avgScore?: number
}

export interface CourseFormData {
  name: string
  code: string
  description: string
  credits: number
  instructor: string
  semester: string
  maxCapacity: number
  schedule: {
    days: string[]
    time: string
    location: string
  }
}