import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { Flashcard, QuizQuestion, StudySession } from '@/types/ai'
import { getFromCache, saveToCache } from '@/services/cache'

interface StudyState {
  flashcards: Flashcard[]
  quizQuestions: QuizQuestion[]
  studySessions: StudySession[]
  favorites: string[]
  recentTopics: string[]
  currentSession?: StudySession
}

type StudyAction =
  | { type: 'ADD_FLASHCARD'; payload: Flashcard }
  | { type: 'UPDATE_FLASHCARD'; payload: { id: string; updates: Partial<Flashcard> } }
  | { type: 'DELETE_FLASHCARD'; payload: string }
  | { type: 'ADD_QUIZ_QUESTION'; payload: QuizQuestion }
  | { type: 'ADD_STUDY_SESSION'; payload: StudySession }
  | { type: 'UPDATE_SESSION'; payload: { id: string; updates: Partial<StudySession> } }
  | { type: 'ADD_FAVORITE'; payload: string }
  | { type: 'REMOVE_FAVORITE'; payload: string }
  | { type: 'ADD_RECENT_TOPIC'; payload: string }
  | { type: 'LOAD_CACHED_DATA'; payload: Partial<StudyState> }

const initialState: StudyState = {
  flashcards: [],
  quizQuestions: [],
  studySessions: [],
  favorites: [],
  recentTopics: [],
}

const StudyContext = createContext<{
  state: StudyState
  dispatch: React.Dispatch<StudyAction>
  addFlashcard: (flashcard: Omit<Flashcard, 'id' | 'createdAt' | 'timesReviewed'>) => void
  addQuizQuestion: (question: Omit<QuizQuestion, 'id'>) => void
  addFavorite: (topic: string) => void
  removeFavorite: (topic: string) => void
  addRecentTopic: (topic: string) => void
} | undefined>(undefined)

function studyReducer(state: StudyState, action: StudyAction): StudyState {
  switch (action.type) {
    case 'ADD_FLASHCARD':
      return {
        ...state,
        flashcards: [...state.flashcards, action.payload]
      }
    case 'UPDATE_FLASHCARD':
      return {
        ...state,
        flashcards: state.flashcards.map(card =>
          card.id === action.payload.id
            ? { ...card, ...action.payload.updates }
            : card
        )
      }
    case 'DELETE_FLASHCARD':
      return {
        ...state,
        flashcards: state.flashcards.filter(card => card.id !== action.payload)
      }
    case 'ADD_QUIZ_QUESTION':
      return {
        ...state,
        quizQuestions: [...state.quizQuestions, action.payload]
      }
    case 'ADD_STUDY_SESSION':
      return {
        ...state,
        studySessions: [...state.studySessions, action.payload],
        currentSession: action.payload
      }
    case 'UPDATE_SESSION':
      return {
        ...state,
        studySessions: state.studySessions.map(session =>
          session.id === action.payload.id
            ? { ...session, ...action.payload.updates }
            : session
        ),
        currentSession: state.currentSession?.id === action.payload.id
          ? { ...state.currentSession, ...action.payload.updates }
          : state.currentSession
      }
    case 'ADD_FAVORITE':
      return {
        ...state,
        favorites: [...state.favorites, action.payload]
      }
    case 'REMOVE_FAVORITE':
      return {
        ...state,
        favorites: state.favorites.filter(fav => fav !== action.payload)
      }
    case 'ADD_RECENT_TOPIC':
      return {
        ...state,
        recentTopics: [
          action.payload,
          ...state.recentTopics.filter(topic => topic !== action.payload)
        ].slice(0, 10) // Keep only 10 recent topics
      }
    case 'LOAD_CACHED_DATA':
      return { ...state, ...action.payload }
    default:
      return state
  }
}

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(studyReducer, initialState)

  // Load cached data on mount
  useEffect(() => {
    const loadCachedData = async () => {
      try {
        const [flashcards, favorites, recentTopics] = await Promise.all([
          getFromCache('flashcards'),
          getFromCache('favorites'),
          getFromCache('recentTopics')
        ])

        dispatch({
          type: 'LOAD_CACHED_DATA',
          payload: {
            flashcards: flashcards || [],
            favorites: favorites || [],
            recentTopics: recentTopics || []
          }
        })
      } catch (error) {
        console.error('Failed to load cached study data:', error)
      }
    }

    loadCachedData()
  }, [])

  // Cache data whenever it changes
  useEffect(() => {
    saveToCache('flashcards', state.flashcards)
  }, [state.flashcards])

  useEffect(() => {
    saveToCache('favorites', state.favorites)
  }, [state.favorites])

  useEffect(() => {
    saveToCache('recentTopics', state.recentTopics)
  }, [state.recentTopics])

  const addFlashcard = (flashcard: Omit<Flashcard, 'id' | 'createdAt' | 'timesReviewed'>) => {
    const newFlashcard: Flashcard = {
      ...flashcard,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      timesReviewed: 0
    }
    dispatch({ type: 'ADD_FLASHCARD', payload: newFlashcard })
  }

  const addQuizQuestion = (question: Omit<QuizQuestion, 'id'>) => {
    const newQuestion: QuizQuestion = {
      ...question,
      id: Date.now().toString()
    }
    dispatch({ type: 'ADD_QUIZ_QUESTION', payload: newQuestion })
  }

  const addFavorite = (topic: string) => {
    if (!state.favorites.includes(topic)) {
      dispatch({ type: 'ADD_FAVORITE', payload: topic })
    }
  }

  const removeFavorite = (topic: string) => {
    dispatch({ type: 'REMOVE_FAVORITE', payload: topic })
  }

  const addRecentTopic = (topic: string) => {
    dispatch({ type: 'ADD_RECENT_TOPIC', payload: topic })
  }

  return (
    <StudyContext.Provider value={{
      state,
      dispatch,
      addFlashcard,
      addQuizQuestion,
      addFavorite,
      removeFavorite,
      addRecentTopic
    }}>
      {children}
    </StudyContext.Provider>
  )
}

export function useStudy() {
  const context = useContext(StudyContext)
  if (!context) {
    throw new Error('useStudy must be used within a StudyProvider')
  }
  return context
}