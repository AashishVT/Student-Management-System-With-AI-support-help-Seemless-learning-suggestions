import { motion } from 'framer-motion'
import { Calendar, Users, FileText, Clock, CheckCircle } from 'lucide-react'
import { Assignment } from '@/types/course'

interface CourseAssignmentProps {
  assignment: Assignment
  onEdit?: () => void
  onDelete?: () => void
}

export function CourseAssignment({ assignment, onEdit, onDelete }: CourseAssignmentProps) {
  const submissionRate = (assignment.submissions / 100) * 100 // Assuming 100 students for demo
  const daysUntilDue = Math.ceil((new Date(assignment.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  
  const getUrgencyColor = () => {
    if (daysUntilDue < 0) return 'text-red-600 bg-red-100 dark:bg-red-900/20'
    if (daysUntilDue <= 3) return 'text-orange-600 bg-orange-100 dark:bg-orange-900/20'
    if (daysUntilDue <= 7) return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20'
    return 'text-green-600 bg-green-100 dark:bg-green-900/20'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      className="card-neumorphic p-6"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-1">
            {assignment.title}
          </h3>
          <p className="text-sm text-[var(--text-secondary)] line-clamp-2">
            {assignment.description}
          </p>
        </div>
        
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${getUrgencyColor()}`}>
          {daysUntilDue < 0 ? 'Overdue' : 
           daysUntilDue === 0 ? 'Due Today' : 
           `${daysUntilDue} days left`}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <Calendar size={16} className="mx-auto text-gray-500 mb-1" />
          <p className="text-xs text-[var(--text-secondary)]">Due Date</p>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {new Date(assignment.dueDate).toLocaleDateString()}
          </p>
        </div>
        
        <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <FileText size={16} className="mx-auto text-gray-500 mb-1" />
          <p className="text-xs text-[var(--text-secondary)]">Points</p>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {assignment.points}
          </p>
        </div>
        
        <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <Users size={16} className="mx-auto text-gray-500 mb-1" />
          <p className="text-xs text-[var(--text-secondary)]">Submissions</p>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {assignment.submissions}
          </p>
        </div>
        
        <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <CheckCircle size={16} className="mx-auto text-gray-500 mb-1" />
          <p className="text-xs text-[var(--text-secondary)]">Avg Score</p>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {assignment.avgScore ? `${assignment.avgScore.toFixed(1)}%` : 'N/A'}
          </p>
        </div>
      </div>

      {/* Submission Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--text-secondary)]">Submission Rate</span>
          <span className="font-medium text-[var(--text-primary)]">
            {submissionRate.toFixed(1)}%
          </span>
        </div>
        
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${submissionRate}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-2 rounded-full ${
              submissionRate >= 80 ? 'bg-green-500' :
              submissionRate >= 60 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-2 mt-6 pt-4 border-t border-[var(--border-color)]">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onEdit}
          className="flex-1 btn-secondary text-sm"
        >
          <Edit size={14} className="mr-1" />
          Edit
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex-1 btn-primary text-sm"
        >
          <Users size={14} className="mr-1" />
          Students
        </motion.button>
      </div>
    </motion.div>
  )
}