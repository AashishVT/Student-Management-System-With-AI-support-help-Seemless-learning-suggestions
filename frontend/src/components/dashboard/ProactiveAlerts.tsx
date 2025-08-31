import { motion } from 'framer-motion'
import { AlertTriangle, Users, BookOpen, Clock, ChevronRight } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api } from '@/services/api'

export function ProactiveAlerts() {
  const navigate = useNavigate()
  
  const { data: alerts } = useQuery({
    queryKey: ['proactive-alerts'],
    queryFn: api.getProactiveAlerts,
  })

  const handleAlertClick = (alertType: string, filter?: any) => {
    switch (alertType) {
      case 'inactive-students':
        navigate('/students', { state: { filter: { status: 'inactive' } } })
        break
      case 'missing-assignments':
        navigate('/courses', { state: { filter: { hasUnsubmittedAssignments: true } } })
        break
      default:
        break
    }
  }

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'inactive-students': return Users
      case 'missing-assignments': return BookOpen
      case 'upcoming-deadlines': return Clock
      default: return AlertTriangle
    }
  }

  const getAlertColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
      case 'medium': return 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20'
      default: return 'border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20'
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-neumorphic p-6"
    >
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg">
          <AlertTriangle size={20} className="text-white" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Proactive Alerts</h2>
          <p className="text-[var(--text-secondary)] text-sm">Action items requiring attention</p>
        </div>
      </div>

      <div className="space-y-3">
        {alerts && alerts.length > 0 ? (
          alerts.map((alert: any, index: number) => {
            const Icon = getAlertIcon(alert.type)
            
            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleAlertClick(alert.type, alert.filter)}
                className={`
                  p-4 rounded-lg border cursor-pointer transition-all duration-200
                  hover:shadow-md group ${getAlertColor(alert.priority)}
                `}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleAlertClick(alert.type, alert.filter)
                  }
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Icon size={18} className="text-gray-600 dark:text-gray-300" />
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        {alert.title}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {alert.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight 
                    size={16} 
                    className="text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors" 
                  />
                </div>
              </motion.div>
            )
          })
        ) : (
          <div className="text-center py-8">
            <AlertTriangle size={32} className="mx-auto text-gray-400 mb-3" />
            <p className="text-[var(--text-secondary)]">No alerts at this time</p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              All systems running smoothly!
            </p>
          </div>
        )}
      </div>
    </motion.div>
  )
}