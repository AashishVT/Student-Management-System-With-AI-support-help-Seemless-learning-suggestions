import { Router } from 'express'
import { z } from 'zod'
import { generateAIResponse } from '../services/genaiClient.js'

const router = Router()

// Request validation schema
const querySchema = z.object({
  prompt: z.string()
    .min(1, 'Prompt is required')
    .max(2000, 'Prompt too long (max 2000 characters)'),
  maxTokens: z.number()
    .min(50)
    .max(4000)
    .optional()
    .default(1000),
  stream: z.boolean().optional().default(false),
  context: z.object({
    studentId: z.string().optional(),
    courseId: z.string().optional(),
    previousMessages: z.array(z.any()).optional()
  }).optional()
})

/**
 * POST /api/ai/query
 * Main endpoint for AI assistant queries.
 * Proxies requests to Google Gemini API while keeping API key secure.
 */
router.post('/query', async (req, res) => {
  try {
    // Validate request body
    const validation = querySchema.safeParse(req.body)
    if (!validation.success) {
      return res.status(400).json({
        error: 'Validation Error',
        details: validation.error.errors
      })
    }

    const { prompt, maxTokens, context } = validation.data

    // Check if Gemini API key is configured
    if (!process.env.GEMINI_API_KEY) {
      console.error('GEMINI_API_KEY not configured')
      return res.status(500).json({
        error: 'Configuration Error',
        message: 'AI service not properly configured'
      })
    }

    // Sanitize and enhance prompt with context
    let enhancedPrompt = prompt.trim()
    
    if (context?.studentId) {
      enhancedPrompt = `[Student Context: ${context.studentId}] ${enhancedPrompt}`
    }
    
    if (context?.courseId) {
      enhancedPrompt = `[Course Context: ${context.courseId}] ${enhancedPrompt}`
    }

    // Call Gemini API through our client
    const aiResponse = await generateAIResponse(enhancedPrompt, maxTokens)

    // Structure response for frontend
    const response = {
      answer: aiResponse.answer,
      code: aiResponse.code || undefined,
      flashcards: aiResponse.flashcards || [],
      problems: aiResponse.problems || [],
      suggestions: aiResponse.suggestions || [],
      sources: aiResponse.sources || []
    }

    res.json(response)

  } catch (error: any) {
    console.error('AI query error:', error)

    // Handle specific error types
    if (error.message?.includes('quota')) {
      return res.status(429).json({
        error: 'Quota Exceeded',
        message: 'AI service quota exceeded. Please try again later.'
      })
    }

    if (error.message?.includes('timeout')) {
      return res.status(408).json({
        error: 'Request Timeout',
        message: 'AI request took too long. Please try again.'
      })
    }

    if (error.name === 'AbortError') {
      return res.status(499).json({
        error: 'Request Cancelled',
        message: 'Request was cancelled by client'
      })
    }

    res.status(500).json({
      error: 'AI Service Error',
      message: 'Failed to process AI request. Please try again later.'
    })
  }
})

export { router as aiRouter }