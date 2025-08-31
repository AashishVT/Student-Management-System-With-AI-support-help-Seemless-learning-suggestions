import { useState } from 'react'
import { motion } from 'framer-motion'
import { Brain, Check, X, RotateCcw, Trophy } from 'lucide-react'
import { useStudy } from '@/contexts/StudyContext'

export function QuickQuiz() {
  const { state } = useStudy()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState(0)
  const [quizCompleted, setQuizCompleted] = useState(false)

  const questions = state.quizQuestions
  const currentQuestion = questions[currentIndex]

  const handleAnswer = (answerIndex: number) => {
    setSelectedAnswer(answerIndex)
    setShowResult(true)

    if (answerIndex === currentQuestion.correctAnswer) {
      setScore(prev => prev + 1)
    }

    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1)
        setSelectedAnswer(null)
        setShowResult(false)
      } else {
        setQuizCompleted(true)
      }
    }, 2000)
  }

  const resetQuiz = () => {
    setCurrentIndex(0)
    setSelectedAnswer(null)
    setShowResult(false)
    setScore(0)
    setQuizCompleted(false)
  }

  if (questions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gradient-to-r from-secondary-500 to-accent-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <Brain size={24} className="text-white" />
        </div>
        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">No quiz questions yet</h3>
        <p className="text-[var(--text-secondary)]">
          Quiz questions will be automatically generated from your AI conversations
        </p>
      </div>
    )
  }

  if (quizCompleted) {
    const percentage = Math.round((score / questions.length) * 100)
    
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-8"
      >
        <div className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <Trophy size={32} className="text-white" />
        </div>
        
        <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Quiz Complete!</h3>
        <p className="text-xl text-[var(--text-secondary)] mb-4">
          You scored {score} out of {questions.length} ({percentage}%)
        </p>
        
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-6">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-3 rounded-full ${
              percentage >= 80 ? 'bg-green-500' :
              percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
          />
        </div>

        <button onClick={resetQuiz} className="btn-primary">
          <RotateCcw size={16} className="mr-2" />
          Take Quiz Again
        </button>
      </motion.div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">Quick Quiz</h3>
          <p className="text-[var(--text-secondary)] text-sm">
            Question {currentIndex + 1} of {questions.length}
          </p>
        </div>
        <div className="text-sm text-[var(--text-secondary)]">
          Score: {score}/{currentIndex + (showResult ? 1 : 0)}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${((currentIndex + (showResult ? 1 : 0)) / questions.length) * 100}%` }}
          className="h-2 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all duration-300"
        />
      </div>

      {/* Question */}
      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="space-y-4"
      >
        <div className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
          <h4 className="text-lg font-medium text-[var(--text-primary)] leading-relaxed">
            {currentQuestion.question}
          </h4>
        </div>

        {/* Answer Options */}
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswer === index
            const isCorrect = index === currentQuestion.correctAnswer
            const showCorrectAnswer = showResult && isCorrect
            const showIncorrectSelection = showResult && isSelected && !isCorrect

            return (
              <motion.button
                key={index}
                onClick={() => !showResult && handleAnswer(index)}
                disabled={showResult}
                whileHover={!showResult ? { scale: 1.01 } : {}}
                whileTap={!showResult ? { scale: 0.99 } : {}}
                className={`
                  w-full p-4 text-left rounded-xl border-2 transition-all duration-200
                  ${showCorrectAnswer 
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300' 
                    : showIncorrectSelection
                    ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300'
                    : isSelected
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-[var(--border-color)] hover:border-primary-300 dark:hover:border-primary-700 bg-[var(--bg-primary)]'
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-primary)]">{option}</span>
                  {showResult && (
                    <>
                      {showCorrectAnswer && <Check size={20} className="text-green-500" />}
                      {showIncorrectSelection && <X size={20} className="text-red-500" />}
                    </>
                  )}
                </div>
              </motion.button>
            )
          })}
        </div>

        {/* Explanation */}
        {showResult && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-[var(--border-color)]"
          >
            <h5 className="font-medium text-[var(--text-primary)] mb-2">Explanation:</h5>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {currentQuestion.explanation}
            </p>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}