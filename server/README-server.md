# AT Student Suite - Backend API

Express.js backend server providing secure API endpoints for the AT Student Suite application.

## Features

- 🔐 **Secure AI Proxy** - Proxies requests to Google Gemini API while keeping API keys secure
- 🛡️ **Security** - CORS, Helmet, rate limiting, and input validation
- 📊 **Health Monitoring** - Health check endpoints for deployment monitoring
- 🚀 **Production Ready** - Error handling, logging, and graceful shutdown

## API Endpoints

### AI Assistant
- `POST /api/ai/query` - Query the AI assistant (proxies to Gemini)
- Rate limited to 10 requests per minute per IP

### Health Checks
- `GET /api/health` - Detailed health status
- `GET /api/health/ready` - Readiness probe for deployments

## Environment Variables

Create a `.env` file in the server directory:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3001
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
```

## Development

```bash
# Install dependencies
npm install

# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test

# Generate sample data
npm run seed
```

## Security Features

- **API Key Protection**: Gemini API key is never exposed to frontend
- **Rate Limiting**: Prevents abuse with configurable limits
- **Input Validation**: All requests validated with Zod schemas
- **CORS**: Configurable cross-origin resource sharing
- **Helmet**: Security headers for production deployment

## Deployment

### Render
1. Connect your GitHub repository
2. Set environment variables in Render dashboard
3. Deploy automatically on push to main branch

### Heroku
```bash
heroku create your-app-name
heroku config:set GEMINI_API_KEY=your_key_here
git push heroku main
```

### Railway
```bash
railway login
railway new
railway add
railway up
```

## Error Handling

The server includes comprehensive error handling:
- Validation errors (400)
- Authentication errors (401)
- Rate limit errors (429)
- Server errors (500)
- Graceful shutdown on SIGTERM/SIGINT

## Monitoring

Health endpoints provide monitoring data:
- Service status
- Memory usage
- Uptime
- Configuration status

Use these endpoints with monitoring services like Pingdom, UptimeRobot, or DataDog.