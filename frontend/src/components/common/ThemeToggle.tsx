import { motion } from 'framer-motion'
import { Sun, Moon, Monitor } from 'lucide-react'
import { useApp } from '@/contexts/AppContext'

export function ThemeToggle() {
  const { state, dispatch } = useApp()

  const themes = [
    { value: 'light', icon: Sun, label: 'Light mode' },
    { value: 'dark', icon: Moon, label: 'Dark mode' },
    { value: 'system', icon: Monitor, label: 'System theme' },
  ] as const

  const currentTheme = themes.find(t => t.value === state.theme) || themes[0]

  const cycleTheme = () => {
    const currentIndex = themes.findIndex(t => t.value === state.theme)
    const nextIndex = (currentIndex + 1) % themes.length
    dispatch({ type: 'SET_THEME', payload: themes[nextIndex].value })
  }

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={cycleTheme}
      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      aria-label={currentTheme.label}
      title={currentTheme.label}
    >
      <currentTheme.icon size={18} className="text-gray-600 dark:text-gray-300" />
    </motion.button>
  )
}