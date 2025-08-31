import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Download, Upload, Filter } from 'lucide-react'
import { StudentTable } from './StudentTable'
import { StudentForm } from './StudentForm'
import { BulkImportExport } from './BulkImportExport'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/services/api'
import { StudentFilters } from '@/types/student'

export function StudentManagement() {
  const [showForm, setShowForm] = useState(false)
  const [showBulkOps, setShowBulkOps] = useState(false)
  const [editingStudent, setEditingStudent] = useState<string | null>(null)
  const [filters, setFilters] = useState<StudentFilters>({})

  const { data: students, isLoading, refetch } = useQuery({
    queryKey: ['students', filters],
    queryFn: () => api.getStudents(filters),
  })

  const handleStudentSaved = () => {
    setShowForm(false)
    setEditingStudent(null)
    refetch()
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
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">Student Management</h1>
          <p className="text-[var(--text-secondary)]">
            Manage student records, track performance, and handle enrollments
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowBulkOps(true)}
            className="btn-secondary"
          >
            <Upload size={16} className="mr-2" />
            Bulk Operations
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowForm(true)}
            className="btn-primary"
          >
            <Plus size={16} className="mr-2" />
            Add Student
          </motion.button>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card-neumorphic p-6"
      >
        <div className="flex items-center space-x-4 mb-4">
          <Filter size={20} className="text-gray-500" />
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">Filters</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Status
            </label>
            <select
              value={filters.status || ''}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value || undefined }))}
              className="w-full input-field"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="graduated">Graduated</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Search
            </label>
            <input
              type="text"
              value={filters.search || ''}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value || undefined }))}
              placeholder="Search by name or email..."
              className="w-full input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Min GPA
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="4"
              value={filters.gpaRange?.[0] || ''}
              onChange={(e) => {
                const value = e.target.value ? parseFloat(e.target.value) : undefined
                setFilters(prev => ({ 
                  ...prev, 
                  gpaRange: value !== undefined ? [value, prev.gpaRange?.[1] || 4] : undefined 
                }))
              }}
              placeholder="0.0"
              className="w-full input-field"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={() => setFilters({})}
              className="btn-secondary w-full"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </motion.div>

      {/* Student Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <StudentTable
          students={students || []}
          isLoading={isLoading}
          onEdit={(id) => {
            setEditingStudent(id)
            setShowForm(true)
          }}
          onRefresh={refetch}
        />
      </motion.div>

      {/* Student Form Modal */}
      {showForm && (
        <StudentForm
          studentId={editingStudent}
          onClose={() => {
            setShowForm(false)
            setEditingStudent(null)
          }}
          onSaved={handleStudentSaved}
        />
      )}

      {/* Bulk Operations Modal */}
      {showBulkOps && (
        <BulkImportExport
          onClose={() => setShowBulkOps(false)}
          onImportComplete={refetch}
        />
      )}
    </div>
  )
}