import { motion } from 'framer-motion'
import { 
  Users, 
  Calendar, 
  MapPin, 
  BookOpen, 
  Edit, 
  Trash2,
  UserPlus,
  BarChart3
} from 'lucide-react'
import { Course } from '@/types/course'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/services/api'
import toast from 'react-hot-toast'

interface CourseCardProps {
  course: Course
}

export function CourseCard({ course }: CourseCardProps) {
  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: api.deleteCourse,
    onSuccess: () => {
      toast.success('Course deleted successfully')
      queryClient.invalidateQueries({ queryKey: ['courses'] })
    },
    onError: () => {
      toast.error('Failed to delete course')
    }
  })

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${course.name}"?`)) {
      deleteMutation.mutate(course.id)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100 dark:bg-green-900/20'
      case 'completed': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/20'
      case 'upcoming': return 'text-orange-600 bg-orange-100 dark:bg-orange-900/20'
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20'
    }
  }

  const enrollmentPercentage = (course.enrolledStudents / course.maxCapacity) * 100

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="card-neumorphic p-6 h-full"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-sm font-medium text-primary-600 bg-primary-100 dark:bg-primary-900/30 px-2 py-1 rounded-full">
              {course.code}
            </span>
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(course.status)}`}>
              {course.status}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-1">
            {course.name}
          </h3>
          <p className="text-sm text-[var(--text-secondary)] line-clamp-2">
            {course.description}
          </p>
        </div>

        <div className="flex items-center space-x-1 ml-4">
          <button
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
            aria-label={`Edit ${course.name}`}
          >
            <Edit size={16} className="text-gray-500" />
          </button>
          <button
            onClick={handleDelete}
            className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors"
            aria-label={`Delete ${course.name}`}
          >
            <Trash2 size={16} className="text-red-500" />
          </button>
        </div>
      </div>

      {/* Course Info */}
      <div className="space-y-3 mb-6">
        <div className="flex items-center space-x-2 text-sm text-[var(--text-secondary)]">
          <Users size={16} />
          <span>Instructor: {course.instructor}</span>
        </div>

        <div className="flex items-center space-x-2 text-sm text-[var(--text-secondary)]">
          <Calendar size={16} />
          <span>{course.schedule.days.join(', ')} at {course.schedule.time}</span>
        </div>

        <div className="flex items-center space-x-2 text-sm text-[var(--text-secondary)]">
          <MapPin size={16} />
          <span>{course.schedule.location}</span>
        </div>

        <div className="flex items-center space-x-2 text-sm text-[var(--text-secondary)]">
          <BookOpen size={16} />
          <span>{course.credits} Credits • {course.semester}</span>
        </div>
      </div>

      {/* Enrollment Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-[var(--text-secondary)]">Enrollment</span>
          <span className="font-medium text-[var(--text-primary)]">
            {course.enrolledStudents}/{course.maxCapacity}
          </span>
        </div>
        
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${enrollmentPercentage}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-2 rounded-full ${
              enrollmentPercentage >= 90 ? 'bg-red-500' :
              enrollmentPercentage >= 75 ? 'bg-yellow-500' : 'bg-green-500'
            }`}
          />
        </div>
      </div>

      {/* Assignments Preview */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-[var(--text-primary)] mb-3">
          Recent Assignments ({course.assignments.length})
        </h4>
        
        {course.assignments.length > 0 ? (
          <div className="space-y-2">
            {course.assignments.slice(0, 3).map((assignment) => (
              <div key={assignment.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {assignment.title}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Due: {new Date(assignment.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {assignment.points} pts
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {assignment.submissions} submissions
                  </p>
                </div>
              </div>
            ))}
            
            {course.assignments.length > 3 && (
              <p className="text-xs text-[var(--text-secondary)] text-center">
                +{course.assignments.length - 3} more assignments
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-[var(--text-secondary)]">No assignments yet</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex-1 btn-primary text-sm"
        >
          <UserPlus size={16} className="mr-1" />
          Manage Students
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex-1 btn-secondary text-sm"
        >
          <BarChart3 size={16} className="mr-1" />
          View Analytics
        </motion.button>
      </div>
    </motion.div>
  )
}