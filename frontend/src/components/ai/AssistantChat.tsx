import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, User, Code, Copy, Heart, Volume2, Square } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { ChatMessage } from '@/types/ai'
import { queryAI } from '@/services/ai-client'
import { useStudy } from '@/contexts/StudyContext'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import toast from 'react-hot-toast'

export function AssistantChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [abortController, setAbortController] = useState<AbortController | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { addFlashcard, addQuizQuestion, addRecentTopic, addFavorite } = useStudy()

  const aiMutation = useMutation({
    mutationFn: ({ prompt, signal }: { prompt: string; signal?: AbortSignal }) => 
      queryAI({ prompt }, signal),
    onSuccess: (response, variables) => {
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'user',
        content: variables.prompt,
        timestamp: new Date().toISOString(),
      }

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: response.answer,
        code: response.code,
        timestamp: new Date().toISOString(),
      }

      setMessages(prev => [...prev, userMessage, aiMessage])

      // Auto-generate flashcards from response
      if (response.flashcards) {
        response.flashcards.forEach(card => addFlashcard(card))
      }

      // Add quiz questions
      if (response.problems) {
        response.problems.forEach(question => addQuizQuestion(question))
      }

      // Track recent topic
      addRecentTopic(variables.prompt.slice(0, 50))
    },
    onError: (error) => {
      toast.error('Failed to get AI response. Please try again.')
      console.error('AI query failed:', error)
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || aiMutation.isPending) return

    const controller = new AbortController()
    setAbortController(controller)

    aiMutation.mutate({ 
      prompt: input.trim(),
      signal: controller.signal
    })
    
    setInput('')
  }

  const handleAbort = () => {
    if (abortController) {
      abortController.abort()
      setAbortController(null)
      toast.success('Request cancelled')
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Copied to clipboard')
    } catch (error) {
      toast.error('Failed to copy')
    }
  }

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.9
      utterance.pitch = 1
      speechSynthesis.speak(utterance)
      toast.success('Speaking...')
    } else {
      toast.error('Text-to-speech not supported')
    }
  }

  const favoriteMessage = (content: string) => {
    addFavorite(content.slice(0, 100))
    toast.success('Added to favorites')
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="h-[600px] flex flex-col">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-4">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`
                max-w-[80%] rounded-2xl p-4 
                ${message.type === 'user' 
                  ? 'bg-primary-500 text-white' 
                  : 'bg-gray-100 dark:bg-gray-800 text-[var(--text-primary)]'
                }
              `}>
                <div className="flex items-start space-x-2">
                  {message.type === 'assistant' && (
                    <Bot size={16} className="text-primary-500 mt-1 flex-shrink-0" />
                  )}
                  {message.type === 'user' && (
                    <User size={16} className="text-white mt-1 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                      {message.content}
                    </p>
                    
                    {message.code && (
                      <div className="mt-3 p-3 bg-gray-900 rounded-lg overflow-x-auto">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <Code size={14} className="text-gray-400" />
                            <span className="text-xs text-gray-400">Code</span>
                          </div>
                          <button
                            onClick={() => copyToClipboard(message.code!)}
                            className="text-gray-400 hover:text-white transition-colors"
                            aria-label="Copy code"
                          >
                            <Copy size={14} />
                          </button>
                        </div>
                        <pre className="text-sm text-gray-100 font-mono">
                          <code>{message.code}</code>
                        </pre>
                      </div>
                    )}

                    {message.type === 'assistant' && (
                      <div className="flex items-center space-x-2 mt-3 pt-2 border-t border-gray-200 dark:border-gray-700">
                        <button
                          onClick={() => copyToClipboard(message.content)}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                          aria-label="Copy message"
                        >
                          <Copy size={14} className="text-gray-500" />
                        </button>
                        <button
                          onClick={() => speakText(message.content)}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                          aria-label="Speak message"
                        >
                          <Volume2 size={14} className="text-gray-500" />
                        </button>
                        <button
                          onClick={() => favoriteMessage(message.content)}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                          aria-label="Add to favorites"
                        >
                          <Heart size={14} className="text-gray-500" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {aiMutation.isPending && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-4 flex items-center space-x-3">
              <Bot size={16} className="text-primary-500" />
              <LoadingSpinner size="sm" />
              <span className="text-sm text-[var(--text-secondary)]">AI is thinking...</span>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-[var(--border-color)] pt-4 mt-4">
        <form onSubmit={handleSubmit} className="flex space-x-4">
          <div className="flex-1">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about your studies..."
              className="w-full input-field"
              disabled={aiMutation.isPending}
              aria-label="Ask AI assistant"
            />
          </div>
          
          {aiMutation.isPending ? (
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={handleAbort}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors flex items-center space-x-2"
              aria-label="Cancel request"
            >
              <Square size={16} />
              <span>Cancel</span>
            </motion.button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="submit"
              disabled={!input.trim()}
              className="px-4 py-2 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              aria-label="Send message"
            >
              <Send size={16} />
              <span>Ask</span>
            </motion.button>
          )}
        </form>

        <div className="mt-3 flex flex-wrap gap-2">
          {[
            'Explain React hooks',
            'Help with JavaScript arrays',
            'CSS Grid vs Flexbox',
            'Async/await best practices'
          ].map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => setInput(suggestion)}
              className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}