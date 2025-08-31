/**
 * Seed script to generate sample data for development and testing.
 * Run with: npm run seed
 */

console.log('🌱 Seeding sample data for AT Student Suite...')

// Sample students data
const sampleStudents = [
  {
    firstName: 'Alice',
    lastName: 'Johnson',
    email: 'alice.johnson@university.edu',
    gpa: 3.85,
    status: 'active',
    enrollmentDate: '2023-09-01',
    courses: ['CS 101', 'MATH 201'],
    totalCredits: 45
  },
  {
    firstName: 'Bob',
    lastName: 'Smith',
    email: 'bob.smith@university.edu',
    gpa: 3.42,
    status: 'active',
    enrollmentDate: '2023-09-01',
    courses: ['CS 101', 'ENG 101'],
    totalCredits: 38
  },
  {
    firstName: 'Charlie',
    lastName: 'Brown',
    email: 'charlie.brown@university.edu',
    gpa: 2.98,
    status: 'inactive',
    enrollmentDate: '2022-09-01',
    courses: ['HIST 101'],
    totalCredits: 67
  },
  {
    firstName: 'Diana',
    lastName: 'Wilson',
    email: 'diana.wilson@university.edu',
    gpa: 3.91,
    status: 'active',
    enrollmentDate: '2024-01-15',
    courses: ['CS 201', 'MATH 301'],
    totalCredits: 78
  },
  {
    firstName: 'Eva',
    lastName: 'Garcia',
    email: 'eva.garcia@university.edu',
    gpa: 4.0,
    status: 'graduated',
    enrollmentDate: '2020-09-01',
    courses: [],
    totalCredits: 120
  }
]

// Sample courses data
const sampleCourses = [
  {
    name: 'Introduction to Computer Science',
    code: 'CS 101',
    description: 'Fundamental concepts of computer science and programming',
    credits: 3,
    instructor: 'Dr. Sarah Johnson',
    semester: 'Fall 2024',
    maxCapacity: 30,
    enrolledStudents: 28,
    schedule: {
      days: ['Monday', 'Wednesday', 'Friday'],
      time: '10:00 AM - 11:00 AM',
      location: 'Room 205'
    },
    assignments: [
      {
        title: 'Programming Basics',
        description: 'Introduction to variables and functions',
        dueDate: '2024-02-15',
        points: 100,
        submissions: 25
      }
    ]
  },
  {
    name: 'Data Structures and Algorithms',
    code: 'CS 201',
    description: 'Advanced programming concepts and algorithm design',
    credits: 4,
    instructor: 'Prof. Michael Chen',
    semester: 'Fall 2024',
    maxCapacity: 25,
    enrolledStudents: 24,
    schedule: {
      days: ['Tuesday', 'Thursday'],
      time: '2:00 PM - 3:30 PM',
      location: 'Room 301'
    },
    assignments: [
      {
        title: 'Binary Trees Implementation',
        description: 'Implement basic binary tree operations',
        dueDate: '2024-02-20',
        points: 150,
        submissions: 22
      }
    ]
  }
]

// Sample weekly activity data
const weeklyActivity = [
  { week: 'Week 1', students: 980, activity: 850 },
  { week: 'Week 2', students: 1020, activity: 920 },
  { week: 'Week 3', students: 1100, activity: 980 },
  { week: 'Week 4', students: 1150, activity: 1020 },
  { week: 'Week 5', students: 1200, activity: 1100 },
  { week: 'Week 6', students: 1180, activity: 1080 },
  { week: 'Week 7', students: 1220, activity: 1150 },
  { week: 'Week 8', students: 1247, activity: 1156 },
]

console.log('✅ Sample data generated successfully!')
console.log(`📊 Created ${sampleStudents.length} sample students`)
console.log(`📚 Created ${sampleCourses.length} sample courses`)
console.log(`📈 Generated ${weeklyActivity.length} weeks of activity data`)
console.log('')
console.log('💡 This data is used by the mock API service in development.')
console.log('🚀 Start the development server with: npm run dev')

export { sampleStudents, sampleCourses, weeklyActivity }