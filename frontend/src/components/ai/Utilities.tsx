import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Copy, 
  Volume2, 
  Heart, 
  Download, 
  Upload, 
  Trash2,
  Settings,
  VolumeX
} from 'lucide-react'
import { useStudy } from '@/contexts/StudyContext'
import toast from 'react-hot-toast'

export function Utilities() {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const { state, dispatch } = useStudy()

  const copyAllFlashcards = async () => {
    const text = state.flashcards.map(card => 
      `Q: ${card.front}\nA: ${card.back}\n---`
    ).join('\n')
    
    try {
      await navigator.clipboard.writeText(text)
      toast.success('All flashcards copied to clipboard')
    } catch (error) {
      toast.error('Failed to copy flashcards')
    }
  }

  const exportData = () => {
    const data = {
      flashcards: state.flashcards,
      favorites: state.favorites,
      recentTopics: state.recentTopics,
      exportDate: new Date().toISOString()
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `at-study-data-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    toast.success('Study data exported successfully')
  }

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        
        if (data.flashcards) {
          data.flashcards.forEach((card: any) => {
            dispatch({ type: 'ADD_FLASHCARD', payload: card })
          })
        }
        
        if (data.favorites) {
          data.favorites.forEach((favorite: string) => {
            dispatch({ type: 'ADD_FAVORITE', payload: favorite })
          })
        }

        toast.success('Study data imported successfully')
      } catch (error) {
        toast.error('Failed to import data - invalid file format')
      }
    }
    reader.readAsText(file)
  }

  const clearAllData = () => {
    if (window.confirm('Are you sure you want to clear all study data? This cannot be undone.')) {
      // Clear flashcards
      state.flashcards.forEach(card => {
        dispatch({ type: 'DELETE_FLASHCARD', payload: card.id })
      })
      
      // Clear favorites and recent topics
      dispatch({ type: 'CLEAR_NOTIFICATIONS' })
      
      toast.success('All study data cleared')
    }
  }

  const toggleSpeech = () => {
    if (isSpeaking) {
      speechSynthesis.cancel()
      setIsSpeaking(false)
      toast.success('Speech stopped')
    } else {
      const text = "Welcome to the AT Student Suite AI Assistant. I'm here to help you with your studies!"
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.onend = () => setIsSpeaking(false)
      speechSynthesis.speak(utterance)
      setIsSpeaking(true)
      toast.success('Speaking welcome message')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">Study Utilities</h3>
        <p className="text-[var(--text-secondary)] text-sm">
          Manage your study data and preferences
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={copyAllFlashcards}
          className="p-4 border border-[var(--border-color)] rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
        >
          <div className="flex items-center space-x-3">
            <Copy size={20} className="text-blue-500" />
            <div>
              <p className="font-medium text-[var(--text-primary)]">Copy Flashcards</p>
              <p className="text-xs text-[var(--text-secondary)]">Copy all to clipboard</p>
            </div>
          </div>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={toggleSpeech}
          className="p-4 border border-[var(--border-color)] rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
        >
          <div className="flex items-center space-x-3">
            {isSpeaking ? (
              <VolumeX size={20} className="text-red-500" />
            ) : (
              <Volume2 size={20} className="text-green-500" />
            )}
            <div>
              <p className="font-medium text-[var(--text-primary)]">
                {isSpeaking ? 'Stop Speaking' : 'Test Speech'}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {isSpeaking ? 'Stop current speech' : 'Test text-to-speech'}
              </p>
            </div>
          </div>
        </motion.button>
      </div>

      {/* Data Management */}
      <div className="space-y-4">
        <h4 className="font-semibold text-[var(--text-primary)]">Data Management</h4>
        
        <div className="space-y-3">
          <motion.button
            whileHover={{ scale: 1.01 }}
            onClick={exportData}
            className="w-full p-4 border border-[var(--border-color)] rounded-xl hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors text-left"
          >
            <div className="flex items-center space-x-3">
              <Download size={20} className="text-green-500" />
              <div>
                <p className="font-medium text-[var(--text-primary)]">Export Study Data</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Download your flashcards and progress
                </p>
              </div>
            </div>
          </motion.button>

          <div className="relative">
            <input
              type="file"
              accept=".json"
              onChange={importData}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              aria-label="Import study data"
            />
            <motion.div
              whileHover={{ scale: 1.01 }}
              className="w-full p-4 border border-[var(--border-color)] rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Upload size={20} className="text-blue-500" />
                <div>
                  <p className="font-medium text-[var(--text-primary)]">Import Study Data</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Upload previously exported data
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            onClick={clearAllData}
            className="w-full p-4 border border-red-200 dark:border-red-800 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-left"
          >
            <div className="flex items-center space-x-3">
              <Trash2 size={20} className="text-red-500" />
              <div>
                <p className="font-medium text-red-600 dark:text-red-400">Clear All Data</p>
                <p className="text-xs text-red-500 dark:text-red-400">
                  Permanently delete all study data
                </p>
              </div>
            </div>
          </motion.button>
        </div>
      </div>

      {/* Statistics */}
      <div className="space-y-4">
        <h4 className="font-semibold text-[var(--text-primary)]">Study Statistics</h4>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl text-center">
            <p className="text-2xl font-bold text-[var(--text-primary)]">
              {state.flashcards.length}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Total Flashcards</p>
          </div>
          
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl text-center">
            <p className="text-2xl font-bold text-[var(--text-primary)]">
              {state.favorites.length}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Favorites</p>
          </div>
          
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl text-center">
            <p className="text-2xl font-bold text-[var(--text-primary)]">
              {state.recentTopics.length}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Recent Topics</p>
          </div>
          
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl text-center">
            <p className="text-2xl font-bold text-[var(--text-primary)]">
              {state.flashcards.reduce((acc, card) => acc + card.timesReviewed, 0)}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">Total Reviews</p>
          </div>
        </div>
      </div>
    </div>
  )
}