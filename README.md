# AT Student Suite

A comprehensive student management dashboard with an AI-powered learning assistant built with React, TypeScript, and Google Gemini.

## Features

- 📊 **Smart Dashboard** - Interactive charts, predictions, and proactive alerts
- 👥 **Student Management** - Advanced data tables with bulk operations
- 📚 **Course Management** - Assignment tracking and enrollment management
- 🤖 **AI Learning Assistant** - Powered by Google Gemini for personalized help
- 🌐 **Offline-First** - Smart caching and background sync
- 🎨 **Beautiful Design** - Apple-inspired UI with dark/light themes
- ♿ **Fully Accessible** - WCAG AA compliant with keyboard navigation
- 📱 **Responsive** - Optimized for mobile, tablet, and desktop

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Google Gemini API key

### Installation

1. **Clone and install dependencies**
```bash
git clone <repository-url>
cd at-student-suite
npm run install:all
```

2. **Configure environment variables**
```bash
# Copy server environment template
cp server/.env.example server/.env

# Edit server/.env and add your Gemini API key:
# GEMINI_API_KEY=your_actual_api_key_here
```

3. **Start development servers**
```bash
npm run dev
```

This starts:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

4. **Seed sample data (optional)**
```bash
npm run seed
```

## Project Structure

```
at-student-suite/
├── frontend/           # React + TypeScript + Vite
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── contexts/   # React contexts and providers
│   │   ├── services/   # API and data services
│   │   ├── utils/      # Utility functions
│   │   └── types/      # TypeScript type definitions
├── server/             # Express + TypeScript API
│   ├── src/           # Server source code
│   └── .env.example   # Environment template
├── tests/             # Test suites
└── .github/           # CI/CD workflows
```

## Environment Variables

### Server (.env)
```bash
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3001
NODE_ENV=development
```

**⚠️ Security Note**: Never commit the actual `.env` file. The Gemini API key is kept secure on the server and never exposed to the frontend.

## Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run build` - Build both applications for production
- `npm test` - Run all tests
- `npm run lint` - Lint all code
- `npm run seed` - Generate sample data

## Testing

```bash
# Run unit tests
npm run frontend:test
npm run server:test

# Run E2E tests
npm run e2e
```

## Deployment

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
# Deploy the dist/ folder
```

### Backend (Render/Heroku)
```bash
cd server
npm run build
# Deploy with GEMINI_API_KEY environment variable
```

## API Documentation

### POST /api/ai/query
Proxy endpoint for AI assistant queries.

**Request:**
```json
{
  "prompt": "Explain React hooks",
  "maxTokens": 1000
}
```

**Response:**
```json
{
  "answer": "React hooks are functions that...",
  "code": "const [state, setState] = useState(0);",
  "flashcards": [
    {"front": "What is useState?", "back": "A hook for state management"}
  ]
}
```

## Troubleshooting

### Common Issues

1. **AI requests failing**
   - Verify GEMINI_API_KEY is set in server/.env
   - Check server logs for API quota/rate limit errors

2. **Charts not rendering**
   - Ensure sample data is loaded via `npm run seed`
   - Check browser console for JavaScript errors

3. **Offline sync not working**
   - Verify IndexedDB is supported in your browser
   - Check Network tab in DevTools for failed requests

## Contributing

1. Fork the repository
2. Create a feature branch
3. Run tests: `npm test`
4. Submit a pull request

## License

MIT License - see LICENSE file for details.