import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { FixedSizeList as List } from 'react-window'
import { 
  ChevronUp, 
  ChevronDown, 
  Edit, 
  Trash2, 
  Mail, 
  Phone,
  Eye,
  MoreHorizontal
} from 'lucide-react'
import { Student } from '@/types/student'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/services/api'
import toast from 'react-hot-toast'

interface StudentTableProps {
  students: Student[]
  isLoading: boolean
  onEdit: (id: string) => void
  onRefresh: () => void
}

type SortField = 'firstName' | 'lastName' | 'email' | 'gpa' | 'status' | 'enrollmentDate'
type SortDirection = 'asc' | 'desc'

export function StudentTable({ students, isLoading, onEdit, onRefresh }: StudentTableProps) {
  const [sortField, setSortField] = useState<SortField>('lastName')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set())
  const queryClient = useQueryClient()

  const deleteStudentMutation = useMutation({
    mutationFn: api.deleteStudent,
    onSuccess: () => {
      toast.success('Student deleted successfully')
      queryClient.invalidateQueries({ queryKey: ['students'] })
    },
    onError: () => {
      toast.error('Failed to delete student')
    }
  })

  const sortedStudents = useMemo(() => {
    return [...students].sort((a, b) => {
      const aValue = a[sortField]
      const bValue = b[sortField]
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue)
      }
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue
      }
      
      return 0
    })
  }, [students, sortField, sortDirection])

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedStudents(new Set(students.map(s => s.id)))
    } else {
      setSelectedStudents(new Set())
    }
  }

  const handleSelectStudent = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedStudents)
    if (checked) {
      newSelected.add(id)
    } else {
      newSelected.delete(id)
    }
    setSelectedStudents(newSelected)
  }

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      deleteStudentMutation.mutate(id)
    }
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      active: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
      inactive: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
      graduated: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
    }
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status as keyof typeof colors] || colors.active}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  const SortButton = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center space-x-1 text-left font-medium text-[var(--text-primary)] hover:text-primary-600 transition-colors"
    >
      <span>{children}</span>
      {sortField === field && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          {sortDirection === 'asc' ? (
            <ChevronUp size={16} />
          ) : (
            <ChevronDown size={16} />
          )}
        </motion.div>
      )}
    </button>
  )

  if (isLoading) {
    return (
      <div className="card-neumorphic p-8">
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-neumorphic overflow-hidden"
    >
      {/* Table Header */}
      <div className="p-6 border-b border-[var(--border-color)]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">
            Students ({students.length})
          </h2>
          
          {selectedStudents.size > 0 && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-[var(--text-secondary)]">
                {selectedStudents.size} selected
              </span>
              <button className="btn-secondary text-sm">
                Bulk Actions
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="px-6 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedStudents.size === students.length && students.length > 0}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  aria-label="Select all students"
                />
              </th>
              <th className="px-6 py-3 text-left">
                <SortButton field="firstName">Name</SortButton>
              </th>
              <th className="px-6 py-3 text-left">
                <SortButton field="email">Email</SortButton>
              </th>
              <th className="px-6 py-3 text-left">
                <SortButton field="gpa">GPA</SortButton>
              </th>
              <th className="px-6 py-3 text-left">
                <SortButton field="status">Status</SortButton>
              </th>
              <th className="px-6 py-3 text-left">
                <SortButton field="enrollmentDate">Enrolled</SortButton>
              </th>
              <th className="px-6 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-color)]">
            {sortedStudents.map((student, index) => (
              <motion.tr
                key={student.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <td className="px-6 py-4">
                  <input
                    type="checkbox"
                    checked={selectedStudents.has(student.id)}
                    onChange={(e) => handleSelectStudent(student.id, e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    aria-label={`Select ${student.firstName} ${student.lastName}`}
                  />
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-semibold">
                        {student.firstName[0]}{student.lastName[0]}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-[var(--text-primary)]">
                        {student.firstName} {student.lastName}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {student.totalCredits} credits
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-2">
                    <Mail size={14} className="text-gray-400" />
                    <span className="text-sm text-[var(--text-primary)]">{student.email}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`
                    font-semibold text-sm
                    ${student.gpa >= 3.5 ? 'text-green-600' : 
                      student.gpa >= 3.0 ? 'text-yellow-600' : 'text-red-600'}
                  `}>
                    {student.gpa.toFixed(2)}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {getStatusBadge(student.status)}
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-[var(--text-secondary)]">
                    {new Date(student.enrollmentDate).toLocaleDateString()}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onEdit(student.id)}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                      aria-label={`Edit ${student.firstName} ${student.lastName}`}
                    >
                      <Edit size={16} className="text-gray-500" />
                    </button>
                    <button
                      onClick={() => handleDelete(student.id)}
                      className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors"
                      aria-label={`Delete ${student.firstName} ${student.lastName}`}
                    >
                      <Trash2 size={16} className="text-red-500" />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {students.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Eye size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">No students found</h3>
            <p className="text-[var(--text-secondary)]">
              Try adjusting your filters or add some students to get started
            </p>
          </div>
        )}
      </div>
    </motion.div>
  )
}