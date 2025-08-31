import { Router } from 'express'

const router = Router()

/**
 * GET /api/health
 * Health check endpoint for monitoring and deployment verification.
 */
router.get('/', (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    services: {
      gemini: process.env.GEMINI_API_KEY ? 'configured' : 'not-configured',
    },
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
    }
  }

  res.json(health)
})

/**
 * GET /api/health/ready
 * Readiness probe for deployment platforms.
 */
router.get('/ready', (req, res) => {
  const isReady = process.env.GEMINI_API_KEY ? true : false
  
  if (isReady) {
    res.json({ status: 'ready' })
  } else {
    res.status(503).json({ 
      status: 'not-ready',
      reason: 'Missing required configuration'
    })
  }
})

export { router as healthRouter }