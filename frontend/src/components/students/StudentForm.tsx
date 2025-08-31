import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, Upload, User } from 'lucide-react'
import { Formik, Form, Field, ErrorMessage } from 'formik'
import * as Yup from 'yup'
import { StudentFormData } from '@/types/student'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/services/api'
import toast from 'react-hot-toast'

interface StudentFormProps {
  studentId?: string | null
  onClose: () => void
  onSaved: () => void
}

const validationSchema = Yup.object({
  firstName: Yup.string()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must be less than 50 characters')
    .required('First name is required'),
  lastName: Yup.string()
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must be less than 50 characters')
    .required('Last name is required'),
  email: Yup.string()
    .email('Invalid email format')
    .required('Email is required'),
  gpa: Yup.number()
    .min(0, 'GPA must be between 0 and 4')
    .max(4, 'GPA must be between 0 and 4')
    .required('GPA is required'),
  status: Yup.string()
    .oneOf(['active', 'inactive', 'graduated'], 'Invalid status')
    .required('Status is required'),
  courses: Yup.array().of(Yup.string()).default([])
})

export function StudentForm({ studentId, onClose, onSaved }: StudentFormProps) {
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null)
  const queryClient = useQueryClient()

  // Fetch student data if editing
  const { data: student } = useQuery({
    queryKey: ['student', studentId],
    queryFn: () => api.getStudent(studentId!),
    enabled: !!studentId,
  })

  // Fetch available courses
  const { data: courses } = useQuery({
    queryKey: ['courses'],
    queryFn: () => api.getCourses(),
  })

  const createMutation = useMutation({
    mutationFn: api.createStudent,
    onSuccess: () => {
      toast.success('Student created successfully')
      queryClient.invalidateQueries({ queryKey: ['students'] })
      onSaved()
    },
    onError: () => {
      toast.error('Failed to create student')
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: StudentFormData }) => 
      api.updateStudent(id, data),
    onSuccess: () => {
      toast.success('Student updated successfully')
      queryClient.invalidateQueries({ queryKey: ['students'] })
      queryClient.invalidateQueries({ queryKey: ['student', studentId] })
      onSaved()
    },
    onError: () => {
      toast.error('Failed to update student')
    }
  })

  const initialValues: StudentFormData = {
    firstName: student?.firstName || '',
    lastName: student?.lastName || '',
    email: student?.email || '',
    gpa: student?.gpa || 0,
    status: student?.status || 'active',
    courses: student?.courses || [],
  }

  const handleSubmit = (values: StudentFormData) => {
    if (studentId) {
      updateMutation.mutate({ id: studentId, data: values })
    } else {
      createMutation.mutate(values)
    }
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setProfileImagePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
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
        className="bg-[var(--bg-primary)] rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6 border-b border-[var(--border-color)]">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">
              {studentId ? 'Edit Student' : 'Add New Student'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              aria-label="Close dialog"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-6">
          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
            enableReinitialize
          >
            {({ values, setFieldValue, isSubmitting }) => (
              <Form className="space-y-6">
                {/* Profile Image Upload */}
                <div className="flex items-center space-x-6">
                  <div className="relative">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center overflow-hidden">
                      {profileImagePreview ? (
                        <img src={profileImagePreview} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <User size={32} className="text-white" />
                      )}
                    </div>
                    <label className="absolute bottom-0 right-0 p-1 bg-primary-500 hover:bg-primary-600 text-white rounded-full cursor-pointer transition-colors">
                      <Upload size={12} />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        aria-label="Upload profile image"
                      />
                    </label>
                  </div>
                  <div>
                    <h3 className="font-medium text-[var(--text-primary)]">Profile Image</h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Upload a profile picture (optional)
                    </p>
                  </div>
                </div>

                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                      First Name *
                    </label>
                    <Field
                      name="firstName"
                      type="text"
                      className="w-full input-field"
                      placeholder="Enter first name"
                    />
                    <ErrorMessage name="firstName" component="div" className="text-red-500 text-sm mt-1" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                      Last Name *
                    </label>
                    <Field
                      name="lastName"
                      type="text"
                      className="w-full input-field"
                      placeholder="Enter last name"
                    />
                    <ErrorMessage name="lastName" component="div" className="text-red-500 text-sm mt-1" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                    Email Address *
                  </label>
                  <Field
                    name="email"
                    type="email"
                    className="w-full input-field"
                    placeholder="Enter email address"
                  />
                  <ErrorMessage name="email" component="div" className="text-red-500 text-sm mt-1" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                      GPA *
                    </label>
                    <Field
                      name="gpa"
                      type="number"
                      step="0.01"
                      min="0"
                      max="4"
                      className="w-full input-field"
                      placeholder="0.00"
                    />
                    <ErrorMessage name="gpa" component="div" className="text-red-500 text-sm mt-1" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                      Status *
                    </label>
                    <Field
                      name="status"
                      as="select"
                      className="w-full input-field"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="graduated">Graduated</option>
                    </Field>
                    <ErrorMessage name="status" component="div" className="text-red-500 text-sm mt-1" />
                  </div>
                </div>

                {/* Course Selection */}
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                    Enrolled Courses
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-40 overflow-y-auto">
                    {courses?.map((course: any) => (
                      <label key={course.id} className="flex items-center space-x-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                        <input
                          type="checkbox"
                          checked={values.courses.includes(course.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFieldValue('courses', [...values.courses, course.id])
                            } else {
                              setFieldValue('courses', values.courses.filter((id: string) => id !== course.id))
                            }
                          }}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-sm text-[var(--text-primary)]">
                          {course.code} - {course.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex items-center space-x-4 pt-6 border-t border-[var(--border-color)]">
                  <button
                    type="submit"
                    disabled={isSubmitting || createMutation.isPending || updateMutation.isPending}
                    className="btn-primary disabled:opacity-50"
                  >
                    {isSubmitting ? 'Saving...' : (studentId ? 'Update Student' : 'Create Student')}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </motion.div>
    </motion.div>
  )
}