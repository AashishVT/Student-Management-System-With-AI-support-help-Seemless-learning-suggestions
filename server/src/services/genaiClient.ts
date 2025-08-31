import { GoogleGenerativeAI } from '@google/generative-ai'

/**
 * Google Generative AI client wrapper.
 * Handles communication with Gemini API and response parsing.
 */

interface AIResponse {
  answer: string
  code?: string
  flashcards?: Array<{ front: string; back: string }>
  problems?: Array<{
    question: string
    options: string[]
    correctAnswer: number
    explanation: string
  }>
  suggestions?: string[]
  sources?: string[]
}

class GenAIClient {
  private client: GoogleGenerativeAI
  private model: any

  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY environment variable is required')
    }

    this.client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    this.model = this.client.getGenerativeModel({ model: 'gemini-pro' })
  }

  /**
   * Generate AI response using Gemini Pro model.
   * Includes structured prompt to encourage helpful educational responses.
   */
  async generateResponse(prompt: string, maxTokens: number = 1000): Promise<AIResponse> {
    try {
      // Enhance prompt for educational context
      const enhancedPrompt = `
You are an expert educational AI assistant helping students learn. Please provide helpful, accurate, and educational responses.

If the question involves programming or technical concepts:
1. Provide a clear explanation
2. Include code examples when relevant (wrap in \`\`\`language\`\`\` blocks)
3. Suggest related topics for further learning

If appropriate, you may also suggest flashcard questions and quiz questions to help reinforce learning.

Student Question: ${prompt}

Please respond in a helpful, educational manner.
      `.trim()

      const result = await this.model.generateContent(enhancedPrompt)
      const response = await result.response
      const text = response.text()

      // Parse the response to extract structured data
      const parsed = this.parseResponse(text)

      return {
        answer: parsed.answer,
        code: parsed.code,
        flashcards: parsed.flashcards,
        problems: parsed.problems,
        suggestions: parsed.suggestions,
        sources: []
      }

    } catch (error: any) {
      console.error('Gemini API error:', error)

      // Handle specific Gemini API errors
      if (error.message?.includes('quota')) {
        throw new Error('API quota exceeded')
      }

      if (error.message?.includes('safety')) {
        throw new Error('Content filtered for safety reasons')
      }

      if (error.message?.includes('timeout')) {
        throw new Error('Request timeout')
      }

      throw new Error(`AI generation failed: ${error.message}`)
    }
  }

  /**
   * Parse AI response text to extract structured data.
   * Looks for code blocks, potential flashcards, and quiz questions.
   */
  private parseResponse(text: string): Partial<AIResponse> {
    const result: Partial<AIResponse> = {
      answer: text
    }

    // Extract code blocks
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g
    const codeMatches = Array.from(text.matchAll(codeBlockRegex))
    
    if (codeMatches.length > 0) {
      // Take the first code block
      result.code = codeMatches[0][2].trim()
    }

    // Generate flashcards from key concepts (simple heuristic)
    const flashcards = this.extractFlashcards(text)
    if (flashcards.length > 0) {
      result.flashcards = flashcards
    }

    // Generate quiz questions (simple heuristic)
    const problems = this.extractQuizQuestions(text)
    if (problems.length > 0) {
      result.problems = problems
    }

    // Extract suggestions for further learning
    const suggestions = this.extractSuggestions(text)
    if (suggestions.length > 0) {
      result.suggestions = suggestions
    }

    return result
  }

  /**
   * Extract potential flashcard content from AI response.
   * Uses simple heuristics to identify key concepts.
   */
  private extractFlashcards(text: string): Array<{ front: string; back: string }> {
    const flashcards: Array<{ front: string; back: string }> = []

    // Look for definition patterns
    const definitionRegex = /(\w+(?:\s+\w+)*)\s+(?:is|are|means?)\s+([^.!?]+[.!?])/gi
    const matches = Array.from(text.matchAll(definitionRegex))

    matches.slice(0, 3).forEach(match => {
      const concept = match[1].trim()
      const definition = match[2].trim()
      
      if (concept.length > 3 && definition.length > 10) {
        flashcards.push({
          front: `What is ${concept}?`,
          back: definition
        })
      }
    })

    return flashcards
  }

  /**
   * Extract potential quiz questions from AI response.
   * Creates simple multiple choice questions based on content.
   */
  private extractQuizQuestions(text: string): Array<{
    question: string
    options: string[]
    correctAnswer: number
    explanation: string
  }> {
    const questions: Array<{
      question: string
      options: string[]
      correctAnswer: number
      explanation: string
    }> = []

    // Simple heuristic: if response mentions specific concepts,
    // create a basic question about them
    if (text.toLowerCase().includes('react') && text.toLowerCase().includes('hook')) {
      questions.push({
        question: 'What is the primary purpose of React hooks?',
        options: [
          'To style components',
          'To manage state and side effects in functional components',
          'To create class components',
          'To handle routing'
        ],
        correctAnswer: 1,
        explanation: 'React hooks allow functional components to use state and other React features without writing a class.'
      })
    }

    return questions
  }

  /**
   * Extract learning suggestions from AI response.
   */
  private extractSuggestions(text: string): string[] {
    const suggestions: string[] = []

    // Look for related topics mentioned in the response
    const topicPatterns = [
      /also learn about ([\w\s]+)/gi,
      /you might want to explore ([\w\s]+)/gi,
      /consider studying ([\w\s]+)/gi,
      /related topics include ([\w\s]+)/gi
    ]

    topicPatterns.forEach(pattern => {
      const matches = Array.from(text.matchAll(pattern))
      matches.forEach(match => {
        const suggestion = match[1].trim()
        if (suggestion.length > 3 && suggestion.length < 50) {
          suggestions.push(suggestion)
        }
      })
    })

    return suggestions.slice(0, 5) // Limit to 5 suggestions
  }
}

// Export singleton instance
const genAIClient = new GenAIClient()

/**
 * Main function to generate AI responses.
 * Used by the API routes to get responses from Gemini.
 */
export async function generateAIResponse(prompt: string, maxTokens: number = 1000): Promise<AIResponse> {
  return await genAIClient.generateResponse(prompt, maxTokens)
}