import { motion } from 'framer-motion'
import { TrendingUp, Calendar, Target } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/services/api'

export function PredictionsPanel() {
  const { data: predictions } = useQuery({
    queryKey: ['predictions'],
    queryFn: api.getPredictions,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-neumorphic p-6"
    >
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg">
          <TrendingUp size={20} className="text-white" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Predictions</h2>
          <p className="text-[var(--text-secondary)] text-sm">AI-powered insights</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <div className="flex items-center space-x-3 mb-2">
            <Calendar size={16} className="text-blue-600" />
            <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
              Next Week Forecast
            </span>
          </div>
          <p className="text-sm text-blue-700 dark:text-blue-300">
            Expected {predictions?.nextWeekStudents || 124} active students
            (+{predictions?.growthRate || 3.2}% growth)
          </p>
        </div>

        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
          <div className="flex items-center space-x-3 mb-2">
            <Target size={16} className="text-green-600" />
            <span className="text-sm font-medium text-green-800 dark:text-green-200">
              Performance Trend
            </span>
          </div>
          <p className="text-sm text-green-700 dark:text-green-300">
            Average GPA trending upward by {predictions?.gpaImprovement || 0.15} points
          </p>
        </div>

        <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
          <div className="flex items-center space-x-3 mb-2">
            <TrendingUp size={16} className="text-purple-600" />
            <span className="text-sm font-medium text-purple-800 dark:text-purple-200">
              Engagement Score
            </span>
          </div>
          <p className="text-sm text-purple-700 dark:text-purple-300">
            {predictions?.engagementScore || 87}% student engagement this month
          </p>
        </div>
      </div>
    </motion.div>
  )
}