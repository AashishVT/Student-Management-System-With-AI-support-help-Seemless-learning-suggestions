import { motion } from 'framer-motion'
import { StatCard } from './StatCard'
import { WeeklyActivityChart } from './WeeklyActivityChart'
import { PredictionsPanel } from './PredictionsPanel'
import { ProactiveAlerts } from './ProactiveAlerts'
import { AIBlockCard } from '@/components/ai/AIBlockCard'
import { Users, BookOpen, GraduationCap, TrendingUp } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/services/api'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

export function DashboardOverview() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: api.getDashboardStats,
  })

  const { data: activityData, isLoading: activityLoading } = useQuery({
    queryKey: ['weekly-activity'],
    queryFn: api.getWeeklyActivity,
  })

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  }

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
          Welcome back! 👋
        </h1>
        <p className="text-[var(--text-secondary)]">
          Here's what's happening with your students today.
        </p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div 
        variants={itemVariants}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <StatCard
          title="Total Students"
          value={stats?.totalStudents || 0}
          change={stats?.studentChange || 0}
          icon={Users}
          color="primary"
        />
        <StatCard
          title="Active Students"
          value={stats?.activeStudents || 0}
          change={stats?.activeChange || 0}
          icon={GraduationCap}
          color="secondary"
        />
        <StatCard
          title="Total Courses"
          value={stats?.totalCourses || 0}
          change={stats?.courseChange || 0}
          icon={BookOpen}
          color="accent"
        />
        <StatCard
          title="Average GPA"
          value={stats?.averageGpa || 0}
          change={stats?.gpaChange || 0}
          icon={TrendingUp}
          color="green"
          format="decimal"
        />
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Charts and Data */}
        <div className="lg:col-span-2 space-y-8">
          <motion.div variants={itemVariants}>
            <WeeklyActivityChart 
              data={activityData || []} 
              isLoading={activityLoading} 
            />
          </motion.div>

          <motion.div variants={itemVariants}>
            <PredictionsPanel />
          </motion.div>
        </div>

        {/* Right Column - Alerts and AI */}
        <div className="space-y-8">
          <motion.div variants={itemVariants}>
            <AIBlockCard />
          </motion.div>

          <motion.div variants={itemVariants}>
            <ProactiveAlerts />
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}