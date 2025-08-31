import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Bot, Sparkles, ArrowRight } from 'lucide-react'

export function AIBlockCard() {
  const navigate = useNavigate()

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => navigate('/ai-help')}
      className="card-neumorphic p-6 cursor-pointer group bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 border border-primary-200 dark:border-primary-800"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl group-hover:shadow-lg transition-shadow">
            <Bot size={24} className="text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">AI Learning Assistant</h3>
            <p className="text-[var(--text-secondary)] text-sm">Get instant help with your studies</p>
          </div>
        </div>
        
        <motion.div
          className="opacity-0 group-hover:opacity-100 transition-opacity"
          whileHover={{ x: 5 }}
        >
          <ArrowRight size={20} className="text-primary-500" />
        </motion.div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center space-x-2 text-sm text-[var(--text-secondary)]">
          <Sparkles size={14} className="text-yellow-500" />
          <span>Powered by Google Gemini</span>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
            <p className="text-xs text-[var(--text-secondary)] mb-1">Questions Answered</p>
            <p className="text-lg font-semibold text-[var(--text-primary)]">1,247</p>
          </div>
          <div className="text-center p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
            <p className="text-xs text-[var(--text-secondary)] mb-1">Success Rate</p>
            <p className="text-lg font-semibold text-green-600">96%</p>
          </div>
        </div>

        <div className="pt-2">
          <p className="text-xs text-[var(--text-secondary)] text-center">
            Click to open AI assistant and get personalized help
          </p>
        </div>
      </div>
    </motion.div>
  )
}