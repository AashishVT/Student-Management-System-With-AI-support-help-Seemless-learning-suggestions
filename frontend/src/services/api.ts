import { Student, StudentFilters, StudentFormData } from '@/types/student'
import { Course } from '@/types/course'

// Mock API service - in production, this would call actual endpoints
class ApiService {
  private baseUrl = '/api'

  // Dashboard Stats
  async getDashboardStats() {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))
    
    return {
      totalStudents: 1247,
      activeStudents: 1156,
      totalCourses: 42,
      averageGpa: 3.24,
      studentChange: 5.2,
      activeChange: 3.8,
      courseChange: 2.1,
      gpaChange: 1.5
    }
  }

  async getWeeklyActivity() {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    return [
      { week: 'Week 1', students: 980, activity: 850 },
      { week: 'Week 2', students: 1020, activity: 920 },
      { week: 'Week 3', students: 1100, activity: 980 },
      { week: 'Week 4', students: 1150, activity: 1020 },
      { week: 'Week 5', students: 1200, activity: 1100 },
      { week: 'Week 6', students: 1180, activity: 1080 },
      { week: 'Week 7', students: 1220, activity: 1150 },
      { week: 'Week 8', students: 1247, activity: 1156 },
    ]
  }

  async getPredictions() {
    await new Promise(resolve => setTimeout(resolve, 200))
    
    return {
      nextWeekStudents: 1290,
      growthRate: 3.4,
      gpaImprovement: 0.12,
      engagementScore: 89
    }
  }

  async getProactiveAlerts() {
    await new Promise(resolve => setTimeout(resolve, 150))
    
    return [
      {
        id: '1',
        type: 'inactive-students',
        title: '23 students inactive for 7+ days',
        description: 'Students need re-engagement',
        priority: 'high',
        filter: { status: 'inactive' }
      },
      {
        id: '2',
        type: 'missing-assignments',
        title: '5 courses have ungraded assignments',
        description: 'Assignments pending review',
        priority: 'medium',
        filter: { hasUnsubmittedAssignments: true }
      },
      {
        id: '3',
        type: 'upcoming-deadlines',
        title: '12 assignments due this week',
        description: 'Remind students about deadlines',
        priority: 'low',
        filter: { dueSoon: true }
      }
    ]
  }

  // Students
  async getStudents(filters?: StudentFilters): Promise<Student[]> {
    await new Promise(resolve => setTimeout(resolve, 400))
    
    // Generate mock students
    const mockStudents: Student[] = Array.from({ length: 50 }, (_, i) => ({
      id: `student-${i + 1}`,
      firstName: ['Alice', 'Bob', 'Charlie', 'Diana', 'Eva', 'Frank'][i % 6],
      lastName: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia'][i % 6],
      email: `student${i + 1}@university.edu`,
      gpa: Math.round((Math.random() * 3 + 1) * 100) / 100,
      enrollmentDate: new Date(2024 - Math.floor(Math.random() * 4), Math.floor(Math.random() * 12), 1).toISOString(),
      status: ['active', 'inactive', 'graduated'][Math.floor(Math.random() * 3)] as any,
      courses: [`course-${Math.floor(Math.random() * 10) + 1}`],
      totalCredits: Math.floor(Math.random() * 120) + 30,
      lastActivity: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
    }))

    // Apply filters
    let filteredStudents = mockStudents

    if (filters?.status) {
      filteredStudents = filteredStudents.filter(s => s.status === filters.status)
    }

    if (filters?.search) {
      const search = filters.search.toLowerCase()
      filteredStudents = filteredStudents.filter(s => 
        s.firstName.toLowerCase().includes(search) ||
        s.lastName.toLowerCase().includes(search) ||
        s.email.toLowerCase().includes(search)
      )
    }

    if (filters?.gpaRange) {
      filteredStudents = filteredStudents.filter(s => 
        s.gpa >= (filters.gpaRange![0] || 0) && s.gpa <= (filters.gpaRange![1] || 4)
      )
    }

    return filteredStudents
  }

  async getStudent(id: string): Promise<Student> {
    await new Promise(resolve => setTimeout(resolve, 200))
    
    return {
      id,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@university.edu',
      gpa: 3.45,
      enrollmentDate: '2023-09-01',
      status: 'active',
      courses: ['course-1', 'course-2'],
      totalCredits: 90,
      lastActivity: new Date().toISOString()
    }
  }

  async createStudent(data: StudentFormData): Promise<Student> {
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    return {
      id: `student-${Date.now()}`,
      ...data,
      enrollmentDate: new Date().toISOString(),
      totalCredits: 0,
      lastActivity: new Date().toISOString()
    }
  }

  async updateStudent(id: string, data: StudentFormData): Promise<Student> {
    await new Promise(resolve => setTimeout(resolve, 800))
    
    return {
      id,
      ...data,
      enrollmentDate: '2023-09-01', // Keep original
      totalCredits: 90, // Keep original
      lastActivity: new Date().toISOString()
    }
  }

  async deleteStudent(id: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500))
    // In real implementation, this would delete the student
  }

  async bulkImportStudents(file: File): Promise<{ successful: number; errors: string[] }> {
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Simulate import results
    return {
      successful: 45,
      errors: ['Row 12: Invalid email format', 'Row 18: GPA out of range']
    }
  }

  // Courses
  async getCourses(filters?: { semester?: string }): Promise<Course[]> {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const mockCourses: Course[] = [
      {
        id: 'course-1',
        name: 'Introduction to Computer Science',
        code: 'CS 101',
        description: 'Fundamental concepts of computer science and programming',
        credits: 3,
        instructor: 'Dr. Sarah Johnson',
        semester: 'Fall 2024',
        enrolledStudents: 28,
        maxCapacity: 30,
        schedule: {
          days: ['Monday', 'Wednesday', 'Friday'],
          time: '10:00 AM - 11:00 AM',
          location: 'Room 205'
        },
        assignments: [
          {
            id: 'assign-1',
            title: 'Programming Basics',
            description: 'Introduction to variables and functions',
            dueDate: '2024-02-15',
            points: 100,
            submissions: 25,
            avgScore: 87.5
          }
        ],
        status: 'active'
      },
      {
        id: 'course-2',
        name: 'Data Structures and Algorithms',
        code: 'CS 201',
        description: 'Advanced programming concepts and algorithm design',
        credits: 4,
        instructor: 'Prof. Michael Chen',
        semester: 'Fall 2024',
        enrolledStudents: 24,
        maxCapacity: 25,
        schedule: {
          days: ['Tuesday', 'Thursday'],
          time: '2:00 PM - 3:30 PM',
          location: 'Room 301'
        },
        assignments: [
          {
            id: 'assign-2',
            title: 'Binary Trees Implementation',
            description: 'Implement basic binary tree operations',
            dueDate: '2024-02-20',
            points: 150,
            submissions: 22,
            avgScore: 91.2
          }
        ],
        status: 'active'
      }
    ]

    return filters?.semester && filters.semester !== 'all' 
      ? mockCourses.filter(c => c.semester === filters.semester)
      : mockCourses
  }

  async deleteCourse(id: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500))
    // In real implementation, this would delete the course
  }
}

export const api = new ApiService()