import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { Layout } from '@/components/common/Layout'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { DashboardOverview } from '@/components/dashboard/DashboardOverview'
import { StudentManagement } from '@/components/students/StudentManagement'
import { CourseManagement } from '@/components/courses/CourseManagement'
import { AssistantPage } from '@/components/ai/AssistantPage'

function App() {
  return (
    <ErrorBoundary>
      <Layout>
        <Routes>
          <Route path="/" element={<DashboardOverview />} />
          <Route path="/students" element={<StudentManagement />} />
          <Route path="/courses" element={<CourseManagement />} />
          <Route path="/ai-help" element={<AssistantPage />} />
        </Routes>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            className: 'bg-[var(--bg-primary)] text-[var(--text-primary)]',
          }}
        />
      </Layout>
    </ErrorBoundary>
  )
}

export default App