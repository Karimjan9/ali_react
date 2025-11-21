#!/bin/bash

# Render.com Start Script - Full Stack Production
# Backend + Frontend birga ishga tushadi

set -e  # Exit on error

echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║      🚀 SKILLSWAP - FULL STACK PRODUCTION START 🚀          ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# Get PORT from Render (default: 10000)
PORT=${PORT:-10000}
BACKEND_PORT=8000

echo "🌍 Environment: PRODUCTION"
echo "🔌 Frontend Port: $PORT"
echo "🔌 Backend Port: $BACKEND_PORT"
echo ""

# ============================================
# 1. START BACKEND (Django + Gunicorn)
# ============================================
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🐍 Starting Backend Server..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

cd backend

# Install Python dependencies (if not already installed)
echo "📦 Installing Python dependencies..."
pip install --break-system-packages -r requirements-render.txt || echo "⚠️  Dependencies already installed or error occurred"

# Run migrations
echo "📊 Running database migrations..."
python manage.py migrate --noinput

# Collect static files
echo "📁 Collecting static files..."
python manage.py collectstatic --noinput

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
cd ..

echo "✅ Backend started (PID: $BACKEND_PID)"
echo ""

# Wait for backend to be ready
echo "⏳ Waiting for backend to be ready..."
sleep 5

# ============================================
# 2. START FRONTEND (Next.js)
# ============================================
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "⚛️  Starting Frontend Server..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

cd frontend

# Start Next.js (this will serve on Render's PORT)
echo "🚀 Starting Next.js (port $PORT)..."
PORT=$PORT npm start &

FRONTEND_PID=$!
cd ..

echo "✅ Frontend started (PID: $FRONTEND_PID)"
echo ""

# ============================================
# 3. SUCCESS MESSAGE
# ============================================
echo ""
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║            ✅ FULL STACK SERVERS RUNNING! ✅                 ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
echo "🐍 Backend:  http://0.0.0.0:$BACKEND_PORT (PID: $BACKEND_PID)"
echo "⚛️  Frontend: http://0.0.0.0:$PORT (PID: $FRONTEND_PID)"
echo ""
echo "📊 Backend API:  http://localhost:$BACKEND_PORT/api/"
echo "🌐 Frontend App: http://localhost:$PORT/"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Press Ctrl+C to stop both servers"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# ============================================
# 4. MONITOR & KEEP ALIVE
# ============================================

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down servers..."
    kill $BACKEND_PID 2>/dev/null || true
    kill $FRONTEND_PID 2>/dev/null || true
    echo "✅ Servers stopped"
    exit 0
}

# Trap signals
trap cleanup SIGINT SIGTERM

# Monitor both processes
while true; do
    # Check if backend is still running
    if ! kill -0 $BACKEND_PID 2>/dev/null; then
        echo "❌ Backend crashed! Restarting..."
        cd backend
        gunicorn skillswap.wsgi:application --bind 0.0.0.0:$BACKEND_PORT --workers 2 &
        BACKEND_PID=$!
        cd ..
    fi
    
    # Check if frontend is still running
    if ! kill -0 $FRONTEND_PID 2>/dev/null; then
        echo "❌ Frontend crashed! Restarting..."
        cd frontend
        PORT=$PORT npm start &
        FRONTEND_PID=$!
        cd ..
    fi
    
    sleep 10
done

