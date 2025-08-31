import { useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, Download, X, FileText, AlertCircle } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/services/api'
import toast from 'react-hot-toast'

interface BulkImportExportProps {
  onClose: () => void
  onImportComplete: () => void
}

export function BulkImportExport({ onClose, onImportComplete }: BulkImportExportProps) {
  const [activeTab, setActiveTab] = useState<'import' | 'export'>('import')
  const [dragActive, setDragActive] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [importPreview, setImportPreview] = useState<any[]>([])
  const queryClient = useQueryClient()

  const importMutation = useMutation({
    mutationFn: api.bulkImportStudents,
    onSuccess: (result) => {
      toast.success(`Successfully imported ${result.successful} students`)
      if (result.errors.length > 0) {
        toast.error(`${result.errors.length} students failed to import`)
      }
      queryClient.invalidateQueries({ queryKey: ['students'] })
      onImportComplete()
    },
    onError: () => {
      toast.error('Failed to import students')
    }
  })

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const files = e.dataTransfer.files
    if (files?.[0]) {
      handleFileSelect(files[0])
    }
  }

  const handleFileSelect = (selectedFile: File) => {
    const allowedTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ]

    if (!allowedTypes.includes(selectedFile.type)) {
      toast.error('Please select a CSV or Excel file')
      return
    }

    setFile(selectedFile)
    parseFile(selectedFile)
  }

  const parseFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string
        const lines = text.split('\n').filter(line => line.trim())
        const headers = lines[0].split(',').map(h => h.trim())
        
        const students = lines.slice(1).map((line, index) => {
          const values = line.split(',').map(v => v.trim())
          const student: any = {}
          headers.forEach((header, i) => {
            student[header.toLowerCase().replace(/\s+/g, '')] = values[i]
          })
          student.lineNumber = index + 2 // +2 because we skip header and use 1-based indexing
          return student
        })

        setImportPreview(students.slice(0, 10)) // Show first 10 for preview
      } catch (error) {
        toast.error('Failed to parse file')
        setFile(null)
      }
    }
    reader.readAsText(file)
  }

  const handleImport = () => {
    if (!file) return
    
    importMutation.mutate(file)
  }

  const handleExport = async () => {
    try {
      const students = await api.getStudents()
      const csv = [
        'First Name,Last Name,Email,GPA,Status,Enrollment Date',
        ...students.map(s => 
          `${s.firstName},${s.lastName},${s.email},${s.gpa},${s.status},${s.enrollmentDate}`
        )
      ].join('\n')

      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `students-export-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      toast.success('Students exported successfully')
    } catch (error) {
      toast.error('Failed to export students')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--bg-primary)] rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
      >
        <div className="p-6 border-b border-[var(--border-color)]">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">Bulk Operations</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              aria-label="Close dialog"
            >
              <X size={20} />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 mt-4">
            {[
              { id: 'import', label: 'Import', icon: Upload },
              { id: 'export', label: 'Export', icon: Download },
            ].map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`
                    flex items-center space-x-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200
                    ${isActive 
                      ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300' 
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-gray-100 dark:hover:bg-gray-800'
                    }
                  `}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {activeTab === 'import' && (
            <div className="space-y-6">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <AlertCircle size={20} className="text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-1">
                      Import Requirements
                    </h4>
                    <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                      <li>• File must be CSV or Excel format</li>
                      <li>• Required columns: First Name, Last Name, Email, GPA, Status</li>
                      <li>• GPA must be between 0.0 and 4.0</li>
                      <li>• Status must be: active, inactive, or graduated</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* File Upload Area */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`
                  border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200
                  ${dragActive 
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' 
                    : 'border-gray-300 dark:border-gray-700 hover:border-primary-400'
                  }
                `}
              >
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto">
                    <Upload size={24} className="text-white" />
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
                      {file ? file.name : 'Upload Student Data'}
                    </h3>
                    <p className="text-[var(--text-secondary)]">
                      Drag and drop your CSV or Excel file here, or click to browse
                    </p>
                  </div>

                  <label className="inline-block btn-primary cursor-pointer">
                    Choose File
                    <input
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Preview */}
              {importPreview.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-semibold text-[var(--text-primary)]">
                    Preview (showing first 10 rows)
                  </h4>
                  
                  <div className="overflow-x-auto border border-[var(--border-color)] rounded-lg">
                    <table className="min-w-full">
                      <thead className="bg-gray-50 dark:bg-gray-800">
                        <tr>
                          <th className="px-4 py-2 text-left text-sm font-medium">Line</th>
                          <th className="px-4 py-2 text-left text-sm font-medium">First Name</th>
                          <th className="px-4 py-2 text-left text-sm font-medium">Last Name</th>
                          <th className="px-4 py-2 text-left text-sm font-medium">Email</th>
                          <th className="px-4 py-2 text-left text-sm font-medium">GPA</th>
                          <th className="px-4 py-2 text-left text-sm font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-color)]">
                        {importPreview.map((student, index) => (
                          <tr key={index}>
                            <td className="px-4 py-2 text-sm">{student.lineNumber}</td>
                            <td className="px-4 py-2 text-sm">{student.firstname || student.firstName}</td>
                            <td className="px-4 py-2 text-sm">{student.lastname || student.lastName}</td>
                            <td className="px-4 py-2 text-sm">{student.email}</td>
                            <td className="px-4 py-2 text-sm">{student.gpa}</td>
                            <td className="px-4 py-2 text-sm">{student.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex items-center space-x-4">
                    <button
                      onClick={handleImport}
                      disabled={importMutation.isPending}
                      className="btn-primary disabled:opacity-50"
                    >
                      {importMutation.isPending ? 'Importing...' : 'Import Students'}
                    </button>
                    <button
                      onClick={() => {
                        setFile(null)
                        setImportPreview([])
                      }}
                      className="btn-secondary"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'export' && (
            <div className="space-y-6">
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Download size={24} className="text-white" />
                </div>
                
                <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
                  Export Student Data
                </h3>
                <p className="text-[var(--text-secondary)] mb-6">
                  Download all student records as a CSV file
                </p>

                <button
                  onClick={handleExport}
                  className="btn-primary"
                >
                  <Download size={16} className="mr-2" />
                  Download CSV
                </button>
              </div>

              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                <h4 className="font-medium text-[var(--text-primary)] mb-2">Export Details</h4>
                <ul className="text-sm text-[var(--text-secondary)] space-y-1">
                  <li>• Includes all student records and basic information</li>
                  <li>• CSV format compatible with Excel and Google Sheets</li>
                  <li>• File will be named with current date</li>
                  <li>• No sensitive data included</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}