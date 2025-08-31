#!/bin/bash

# AT Student Suite Demo Recording Script
# This script starts the application and opens the dashboard for demonstration

echo "🚀 Starting AT Student Suite Demo..."

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm run install:all
fi

# Check if .env file exists
if [ ! -f "server/.env" ]; then
    echo "⚠️  Warning: server/.env file not found!"
    echo "📝 Please copy server/.env.example to server/.env and add your Gemini API key"
    echo ""
    echo "Example:"
    echo "cp server/.env.example server/.env"
    echo "# Then edit server/.env and add your GEMINI_API_KEY"
    echo ""
    read -p "Press Enter to continue anyway (AI features will not work)..."
fi

echo "🌱 Generating sample data..."
npm run seed

echo "🔥 Starting development servers..."
echo "📱 Frontend will be available at: http://localhost:5173"
echo "🔧 Backend will be available at: http://localhost:3001"
echo ""
echo "🎯 Demo Flow:"
echo "1. Dashboard overview with stats and charts"
echo "2. Student management with data table"
echo "3. Course management with cards"
echo "4. AI Assistant with chat interface"
echo ""
echo "Press Ctrl+C to stop the demo"
echo ""

# Start the development servers
npm run dev