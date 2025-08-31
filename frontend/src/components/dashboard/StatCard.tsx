import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { DivideIcon as LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: number
  change: number
  icon: LucideIcon
  color: 'primary' | 'secondary' | 'accent' | 'green'
  format?: 'number' | 'decimal' | 'percentage'
}

export function StatCard({ 
  title, 
  value, 
  change, 
  icon: Icon, 
  color, 
  format = 'number' 
}: StatCardProps) {
  const formatValue = (val: number) => {
    switch (format) {
      case 'decimal':
        return val.toFixed(2)
      case 'percentage':
        return `${val.toFixed(1)}%`
      default:
        return val.toLocaleString()
    }
  }

  const colorClasses = {
    primary: 'from-primary-500 to-primary-600',
    secondary: 'from-secondary-500 to-secondary-600',
    accent: 'from-accent-500 to-accent-600',
    green: 'from-green-500 to-green-600',
  }

  const isPositiveChange = change >= 0

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="card-neumorphic p-6 border border-[var(--border-color)]"
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl bg-gradient-to-r ${colorClasses[color]}`}>
          <Icon size={24} className="text-white" />
        </div>
        
        <div className="flex items-center space-x-1 text-sm">
          {isPositiveChange ? (
            <TrendingUp size={16} className="text-green-500" />
          ) : (
            <TrendingDown size={16} className="text-red-500" />
          )}
          <span className={`font-medium ${isPositiveChange ? 'text-green-600' : 'text-red-600'}`}>
            {Math.abs(change).toFixed(1)}%
          </span>
        </div>
      </div>

      <div>
        <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-1">
          {formatValue(value)}
        </h3>
        <p className="text-[var(--text-secondary)] text-sm">{title}</p>
      </div>
    </motion.div>
  )
}