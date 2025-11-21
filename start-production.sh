#!/bin/bash

# Render Start Script - Python Environment (Backend + Frontend)
# Bu script Python environment'da ikkisini ham run qiladi

set -e

echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║     🚀 FULL STACK START (Python + Node) 🚀                   ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# Save script directory
SCRIPT_DIR=$(pwd)

# Get PORT from Render
PORT=${PORT:-10000}
BACKEND_PORT=8000

echo "🌍 Environment: PRODUCTION"
echo "🔌 Frontend Port: $PORT"
echo "🔌 Backend Port: $BACKEND_PORT"
echo "📂 Working Directory: $SCRIPT_DIR"
echo ""

# ============================================
# 1. SETUP NODE.JS PATH
# ============================================
echo "📦 Setting up Node.js..."

# Add Node.js to PATH
export PATH="$HOME/bin:$PATH"

# Check if Node.js is installed
if command -v node &> /dev/null; then
    echo "✅ Node.js $(node --version)"
    echo "✅ npm $(npm --version)"
else
    echo "⚠️  Node.js not found, should be installed in build step"
fi
echo ""

# ============================================
# 2. START BACKEND
# ============================================
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🐍 Starting Backend Server..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

cd "$SCRIPT_DIR/backend"

# Start Gunicorn in background
echo "🚀 Starting Gunicorn (port $BACKEND_PORT)..."
gunicorn skillswap.wsgi:application \
    --bind 0.0.0.0:$BACKEND_PORT \
    --workers 2 \
    --timeout 120 \
    --access-logfile - \
    --error-logfile - \
    --log-level info &

BACKEND_PID=$!
echo "✅ Backend started (PID: $BACKEND_PID)"

# Wait for backend
sleep 3

# ============================================
# 3. START FRONTEND
# ============================================
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "⚛️  Starting Frontend Server..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

cd "$SCRIPT_DIR/frontend"

# Verify .next folder exists
if [ ! -d ".next" ]; then
    echo "❌ .next folder not found! Building..."
    npm run build
fi

echo "✅ .next folder found: $(du -sh .next 2>/dev/null | cut -f1 || echo 'unknown')"

# Add node_modules/.bin to PATH
export PATH="$PWD/node_modules/.bin:$HOME/bin:$PATH"

# Start Next.js (foreground - this binds to Render's PORT)
echo "🚀 Starting Next.js (port $PORT)..."
PORT=$PORT npx next start &

FRONTEND_PID=$!
echo "✅ Frontend started (PID: $FRONTEND_PID)"

# ============================================
# 4. SUCCESS
# ============================================
echo ""
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║          ✅ FULL STACK SERVERS RUNNING! ✅                   ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
echo "🐍 Backend:  http://0.0.0.0:$BACKEND_PORT (PID: $BACKEND_PID)"
echo "⚛️  Frontend: http://0.0.0.0:$PORT (PID: $FRONTEND_PID)"
echo ""
echo "📊 Backend API:  http://localhost:$BACKEND_PORT/api/"
echo "🌐 Frontend App: http://localhost:$PORT/"
echo ""

# ============================================
# 5. KEEP ALIVE
# ============================================

# Cleanup function
cleanup() {
    echo ""
    echo "🛑 Shutting down..."
    kill $BACKEND_PID 2>/dev/null || true
    kill $FRONTEND_PID 2>/dev/null || true
    echo "✅ Servers stopped"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Wait for frontend (foreground process)
wait $FRONTEND_PID

