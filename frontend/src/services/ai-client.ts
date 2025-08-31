import { AIQueryRequest, AIQueryResponse } from '@/types/ai'

/**
 * Frontend client for AI assistant queries.
 * Makes requests to the backend proxy which handles Gemini API calls.
 * This keeps the API key secure on the server side.
 */
export async function queryAI(
  request: AIQueryRequest, 
  signal?: AbortSignal
): Promise<AIQueryResponse> {
  try {
    const response = await fetch('/api/ai/query', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
      signal, // AbortController support for cancellation
    })

    if (!response.ok) {
      throw new Error(`AI request failed: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    
    // Validate response structure
    if (!data.answer) {
      throw new Error('Invalid AI response: missing answer field')
    }

    return {
      answer: data.answer,
      code: data.code || undefined,
      flashcards: data.flashcards || [],
      problems: data.problems || [],
      suggestions: data.suggestions || [],
      sources: data.sources || []
    }
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Request was cancelled')
      }
      throw new Error(`AI query failed: ${error.message}`)
    }
    throw new Error('Unknown error occurred during AI query')
  }
}

/**
 * Create an AbortController for cancelling requests.
 * Usage: const controller = createAbortController()
 *        const response = await queryAI(request, controller.signal)
 */
export function createAbortController(): AbortController {
  return new AbortController()
}