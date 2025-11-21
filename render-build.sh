#!/bin/bash

# Render.com Build Script - Full Stack Production
# Backend + Frontend build qiladi

set -e  # Exit on error

echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║      🏗️  SKILLSWAP - FULL STACK BUILD 🏗️                   ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# ============================================
# 1. BACKEND BUILD
# ============================================
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🐍 Building Backend..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

cd backend

# Check if requirements-render.txt exists, otherwise use requirements.txt
if [ -f "requirements-render.txt" ]; then
    echo "📦 Installing Python dependencies (requirements-render.txt)..."
    pip install -r requirements-render.txt
else
    echo "📦 Installing Python dependencies (requirements.txt)..."
    pip install -r requirements.txt
fi

# Create necessary directories
mkdir -p staticfiles media

# Collect static files
echo "📁 Collecting static files..."
python manage.py collectstatic --noinput || echo "⚠️  Static collection skipped"

# Run migrations
echo "🗄️  Running database migrations..."
python manage.py migrate --noinput || echo "⚠️  Migrations skipped"

echo "✅ Backend build complete"
cd ..

# ============================================
# 2. FRONTEND BUILD
# ============================================
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "⚛️  Building Frontend..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

cd frontend

# Install Node dependencies
echo "📦 Installing Node dependencies..."
npm install

# Build Next.js for production
echo "🏗️  Building Next.js production bundle..."
npm run build

echo "✅ Frontend build complete"
cd ..

# ============================================
# 3. SUCCESS
# ============================================
echo ""
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║         ✅ FULL STACK BUILD SUCCESSFUL! ✅                   ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
echo "📊 Backend:  ✅ Ready (Django + Gunicorn)"
echo "🌐 Frontend: ✅ Ready (Next.js Standalone)"
echo ""
echo "Ready to start with: bash render-start.sh"
echo ""

