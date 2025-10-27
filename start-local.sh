#!/bin/bash

# Start local development environment for Srelttes game

echo "🎲 Starting Srelttes Local Development Environment"
echo ""

# Check if Python virtual environment exists
if [ ! -d "backend-local/venv" ]; then
    echo "📦 Creating Python virtual environment..."
    python3 -m venv backend-local/venv
    source backend-local/venv/bin/activate
    pip install -r backend-local/requirements.txt
else
    source backend-local/venv/bin/activate
fi

echo "✅ Python virtual environment activated"
echo ""

# Start backend in background
echo "🚀 Starting local backend (FastAPI) on http://localhost:8787"
cd backend-local
python main.py &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 2

# Start frontend
echo "🚀 Starting frontend (React + Vite) on http://localhost:5173"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Development servers running!"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:8787"
echo "   Mode:     LOCAL (no cloud dependencies)"
echo ""
echo "   Press Ctrl+C to stop both servers"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Use nvm to get correct Node version
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm use 22

cd frontend
npm run dev

# Cleanup: kill backend when frontend exits
kill $BACKEND_PID
