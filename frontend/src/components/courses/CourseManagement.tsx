import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, BookOpen, Users, Calendar } from 'lucide-react'
import { CourseCard } from './CourseCard'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/services/api'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

export function CourseManagement() {
  const [showForm, setShowForm] = useState(false)
  const [selectedSemester, setSelectedSemester] = useState('all')

  const { data: courses, isLoading } = useQuery({
    queryKey: ['courses', selectedSemester],
    queryFn: () => api.getCourses({ semester: selectedSemester !== 'all' ? selectedSemester : undefined }),
  })

  const semesters = [
    'all',
    'Fall 2024',
    'Spring 2025',
    'Summer 2025'
  ]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">Course Management</h1>
          <p className="text-[var(--text-secondary)]">
            Manage courses, assignments, and student enrollments
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowForm(true)}
          className="btn-primary"
        >
          <Plus size={16} className="mr-2" />
          Add Course
        </motion.button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card-neumorphic p-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Calendar size={20} className="text-gray-500" />
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">Filter by Semester</h3>
          </div>
          
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="input-field w-auto"
          >
            {semesters.map((semester) => (
              <option key={semester} value={semester}>
                {semester === 'all' ? 'All Semesters' : semester}
              </option>
            ))}
          </select>
        </div>
      </motion.div>

      {/* Course Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <div className="card-neumorphic p-6 text-center">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
            <BookOpen size={24} className="text-white" />
          </div>
          <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-1">
            {courses?.length || 0}
          </h3>
          <p className="text-[var(--text-secondary)]">Active Courses</p>
        </div>

        <div className="card-neumorphic p-6 text-center">
          <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-3">
            <Users size={24} className="text-white" />
          </div>
          <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-1">
            {courses?.reduce((acc, course) => acc + course.enrolledStudents, 0) || 0}
          </h3>
          <p className="text-[var(--text-secondary)]">Total Enrollments</p>
        </div>

        <div className="card-neumorphic p-6 text-center">
          <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-3">
            <Calendar size={24} className="text-white" />
          </div>
          <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-1">
            {courses?.reduce((acc, course) => acc + course.assignments.length, 0) || 0}
          </h3>
          <p className="text-[var(--text-secondary)]">Total Assignments</p>
        </div>
      </motion.div>

      {/* Course Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {courses?.map((course, index) => (
          <motion.div
            key={course.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <CourseCard course={course} />
          </motion.div>
        ))}
      </motion.div>

      {courses?.length === 0 && !isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12"
        >
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen size={24} className="text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">No courses found</h3>
          <p className="text-[var(--text-secondary)] mb-6">
            Get started by adding your first course
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary"
          >
            <Plus size={16} className="mr-2" />
            Add Course
          </button>
        </motion.div>
      )}
    </div>
  )
}