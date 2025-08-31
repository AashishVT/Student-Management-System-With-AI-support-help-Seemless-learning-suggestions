import { useState } from 'react'
import { motion } from 'framer-motion'
import { AssistantChat } from './AssistantChat'
import { Flashcards } from './Flashcards'
import { QuickQuiz } from './QuickQuiz'
import { Utilities } from './Utilities'
import { Bot, BookOpen, Brain, Settings } from 'lucide-react'
import { useStudy } from '@/contexts/StudyContext'

export function AssistantPage() {
  const [activeTab, setActiveTab] = useState<'chat' | 'flashcards' | 'quiz' | 'utilities'>('chat')
  const { state } = useStudy()

  const tabs = [
    { id: 'chat', label: 'Chat', icon: Bot },
    { id: 'flashcards', label: 'Flashcards', icon: BookOpen, count: state.flashcards.length },
    { id: 'quiz', label: 'Quiz', icon: Brain, count: state.quizQuestions.length },
    { id: 'utilities', label: 'Utilities', icon: Settings },
  ] as const

  return (
    <div className="max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2">
          AI Learning Assistant
        </h1>
        <p className="text-[var(--text-secondary)]">
          Get personalized help, create flashcards, and test your knowledge
        </p>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Main Chat Area */}
        <div className="xl:col-span-3">
          <div className="card-neumorphic overflow-hidden">
            {/* Tab Navigation */}
            <div className="border-b border-[var(--border-color)] px-6 py-4">
              <nav className="flex space-x-1" role="tablist">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  const isActive = activeTab === tab.id
                  
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      role="tab"
                      aria-selected={isActive}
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
                      {tab.count !== undefined && tab.count > 0 && (
                        <span className="bg-primary-500 text-white text-xs rounded-full px-2 py-0.5 min-w-[20px] text-center">
                          {tab.count}
                        </span>
                      )}
                    </button>
                  )
                })}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                {activeTab === 'chat' && <AssistantChat />}
                {activeTab === 'flashcards' && <Flashcards />}
                {activeTab === 'quiz' && <QuickQuiz />}
                {activeTab === 'utilities' && <Utilities />}
              </motion.div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Recent Topics */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="card-neumorphic p-6"
          >
            <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">Recent Topics</h3>
            <div className="space-y-2">
              {state.recentTopics.slice(0, 5).map((topic, index) => (
                <div key={index} className="p-2 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm text-[var(--text-primary)]">
                  {topic}
                </div>
              ))}
              {state.recentTopics.length === 0 && (
                <p className="text-[var(--text-secondary)] text-sm">No recent topics yet</p>
              )}
            </div>
          </motion.div>

          {/* Favorites */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="card-neumorphic p-6"
          >
            <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">Favorites</h3>
            <div className="space-y-2">
              {state.favorites.slice(0, 5).map((favorite, index) => (
                <div key={index} className="p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg text-sm text-[var(--text-primary)]">
                  {favorite}
                </div>
              ))}
              {state.favorites.length === 0 && (
                <p className="text-[var(--text-secondary)] text-sm">No favorites yet</p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}