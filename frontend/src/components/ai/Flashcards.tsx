import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RotateCcw, Plus, Trash2, Edit3, Check, X } from 'lucide-react'
import { useStudy } from '@/contexts/StudyContext'
import { Flashcard } from '@/types/ai'

export function Flashcards() {
  const { state, dispatch, addFlashcard } = useStudy()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingCard, setEditingCard] = useState<string | null>(null)
  const [formData, setFormData] = useState({ front: '', back: '', subject: '' })

  const flashcards = state.flashcards
  const currentCard = flashcards[currentIndex]

  const nextCard = () => {
    setCurrentIndex((prev) => (prev + 1) % flashcards.length)
    setIsFlipped(false)
  }

  const prevCard = () => {
    setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length)
    setIsFlipped(false)
  }

  const handleReview = (correct: boolean) => {
    if (!currentCard) return

    dispatch({
      type: 'UPDATE_FLASHCARD',
      payload: {
        id: currentCard.id,
        updates: {
          timesReviewed: currentCard.timesReviewed + 1,
          lastReviewed: new Date().toISOString(),
          isCorrect: correct
        }
      }
    })

    nextCard()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.front.trim() || !formData.back.trim()) return

    if (editingCard) {
      dispatch({
        type: 'UPDATE_FLASHCARD',
        payload: {
          id: editingCard,
          updates: formData
        }
      })
      setEditingCard(null)
    } else {
      addFlashcard({
        front: formData.front,
        back: formData.back,
        subject: formData.subject
      })
    }

    setFormData({ front: '', back: '', subject: '' })
    setShowForm(false)
  }

  const deleteCard = (id: string) => {
    dispatch({ type: 'DELETE_FLASHCARD', payload: id })
    if (currentIndex >= flashcards.length - 1) {
      setCurrentIndex(Math.max(0, flashcards.length - 2))
    }
  }

  const startEdit = (card: Flashcard) => {
    setFormData({
      front: card.front,
      back: card.back,
      subject: card.subject || ''
    })
    setEditingCard(card.id)
    setShowForm(true)
  }

  if (flashcards.length === 0 && !showForm) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <RotateCcw size={24} className="text-white" />
        </div>
        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">No flashcards yet</h3>
        <p className="text-[var(--text-secondary)] mb-6">
          Create your first flashcard or let the AI generate them from your conversations
        </p>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary"
        >
          <Plus size={16} className="mr-2" />
          Create Flashcard
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Flashcard Display */}
      {flashcards.length > 0 && !showForm && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              Card {currentIndex + 1} of {flashcards.length}
            </h3>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowForm(true)}
                className="btn-secondary"
              >
                <Plus size={16} className="mr-1" />
                New
              </button>
              <button
                onClick={() => startEdit(currentCard)}
                className="btn-secondary"
              >
                <Edit3 size={16} />
              </button>
              <button
                onClick={() => deleteCard(currentCard.id)}
                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          {/* Flashcard */}
          <motion.div
            className="relative h-64 cursor-pointer"
            onClick={() => setIsFlipped(!isFlipped)}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={isFlipped ? 'back' : 'front'}
                initial={{ rotateY: 90, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                exit={{ rotateY: -90, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-xl border border-[var(--border-color)] shadow-lg flex items-center justify-center p-6"
              >
                <div className="text-center">
                  <p className="text-lg text-[var(--text-primary)] leading-relaxed">
                    {isFlipped ? currentCard.back : currentCard.front}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-4">
                    {isFlipped ? 'Answer' : 'Question'} • Click to flip
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <button
              onClick={prevCard}
              disabled={flashcards.length <= 1}
              className="btn-secondary disabled:opacity-50"
            >
              Previous
            </button>

            <div className="flex items-center space-x-3">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => handleReview(false)}
                className="px-4 py-2 bg-red-100 hover:bg-red-200 dark:bg-red-900/20 dark:hover:bg-red-900/40 text-red-700 dark:text-red-300 rounded-lg transition-colors"
              >
                <X size={16} className="mr-1" />
                Incorrect
              </motion.button>
              
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => handleReview(true)}
                className="px-4 py-2 bg-green-100 hover:bg-green-200 dark:bg-green-900/20 dark:hover:bg-green-900/40 text-green-700 dark:text-green-300 rounded-lg transition-colors"
              >
                <Check size={16} className="mr-1" />
                Correct
              </motion.button>
            </div>

            <button
              onClick={nextCard}
              disabled={flashcards.length <= 1}
              className="btn-secondary disabled:opacity-50"
            >
              Next
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-lg font-semibold text-[var(--text-primary)]">
                {currentCard.timesReviewed}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">Times Reviewed</p>
            </div>
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-lg font-semibold text-[var(--text-primary)]">
                {currentCard.subject || 'General'}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">Subject</p>
            </div>
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-lg font-semibold text-[var(--text-primary)]">
                {currentCard.difficulty || 'Medium'}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">Difficulty</p>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              {editingCard ? 'Edit Flashcard' : 'Create New Flashcard'}
            </h3>
            <button
              onClick={() => {
                setShowForm(false)
                setEditingCard(null)
                setFormData({ front: '', back: '', subject: '' })
              }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Question/Front
              </label>
              <textarea
                value={formData.front}
                onChange={(e) => setFormData(prev => ({ ...prev, front: e.target.value }))}
                className="w-full input-field h-24 resize-none"
                placeholder="Enter the question or front side..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Answer/Back
              </label>
              <textarea
                value={formData.back}
                onChange={(e) => setFormData(prev => ({ ...prev, back: e.target.value }))}
                className="w-full input-field h-24 resize-none"
                placeholder="Enter the answer or back side..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Subject (optional)
              </label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                className="w-full input-field"
                placeholder="e.g., JavaScript, Math, History..."
              />
            </div>

            <div className="flex space-x-3">
              <button type="submit" className="btn-primary">
                {editingCard ? 'Update' : 'Create'} Flashcard
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  setEditingCard(null)
                  setFormData({ front: '', back: '', subject: '' })
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}
    </div>
  )
}