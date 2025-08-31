export interface AIQueryRequest {
  prompt: string
  maxTokens?: number
  stream?: boolean
  context?: {
    studentId?: string
    courseId?: string
    previousMessages?: ChatMessage[]
  }
}

export interface AIQueryResponse {
  answer: string
  code?: string
  flashcards?: Flashcard[]
  problems?: QuizQuestion[]
  suggestions?: string[]
  sources?: string[]
}

export interface ChatMessage {
  id: string
  type: 'user' | 'assistant'
  content: string
  timestamp: string
  code?: string
  isStreaming?: boolean
}

export interface Flashcard {
  id: string
  front: string
  back: string
  subject?: string
  difficulty?: 'easy' | 'medium' | 'hard'
  createdAt: string
  lastReviewed?: string
  timesReviewed: number
  isCorrect?: boolean
}

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
  subject?: string
  difficulty?: 'easy' | 'medium' | 'hard'
}

export interface StudySession {
  id: string
  topic: string
  flashcards: Flashcard[]
  questions: QuizQuestion[]
  startTime: string
  endTime?: string
  score?: number
}