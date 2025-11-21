#!/bin/bash

# Render Build Script - Python Environment (Backend + Frontend)
# Bu script Python environment'da ikkisini ham build qiladi

set -e

echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║     🏗️  FULL STACK BUILD (Python + Node) 🏗️                ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# ============================================
# 1. INSTALL NODE.JS (Direct Binary)
# ============================================
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📦 Installing Node.js..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Save current directory
SCRIPT_DIR=$(pwd)

# Create bin directory
mkdir -p $HOME/bin $HOME/lib

# Download and install Node.js binary
NODE_VERSION="v22.11.0"
NODE_DISTRO="linux-x64"

if [ ! -f "$HOME/bin/node" ]; then
    echo "⬇️  Downloading Node.js ${NODE_VERSION}..."
    cd $HOME
    curl -fsSL "https://nodejs.org/dist/${NODE_VERSION}/node-${NODE_VERSION}-${NODE_DISTRO}.tar.xz" -o node.tar.xz
    tar -xf node.tar.xz
    cp -r node-${NODE_VERSION}-${NODE_DISTRO}/bin/* $HOME/bin/
    cp -r node-${NODE_VERSION}-${NODE_DISTRO}/lib/* $HOME/lib/ 2>/dev/null || mkdir -p $HOME/lib
    rm -rf node.tar.xz node-${NODE_VERSION}-${NODE_DISTRO}
    cd $SCRIPT_DIR
else
    echo "✅ Node.js already installed"
fi

# Add to PATH
export PATH="$HOME/bin:$PATH"

echo "✅ Node.js $(node --version) installed"
echo "✅ npm $(npm --version) installed"
echo ""

# ============================================
# 2. BACKEND BUILD
# ============================================
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🐍 Building Backend..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

cd "$SCRIPT_DIR/backend"

# Install Python dependencies
echo "📦 Installing Python dependencies..."
pip install -r requirements-render.txt

# Create directories
mkdir -p staticfiles media

# Collect static files
echo "📁 Collecting static files..."
python manage.py collectstatic --noinput

# Run migrations
echo "📊 Running migrations..."
python manage.py migrate --noinput

echo "✅ Backend build complete"

# ============================================
# 3. FRONTEND BUILD
# ============================================
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "⚛️  Building Frontend..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Return to script directory
cd "$SCRIPT_DIR/frontend"

# Install Node dependencies
echo "📦 Installing Node dependencies..."
npm install

# Build Next.js
echo "🏗️  Building Next.js..."
npm run build

# Verify .next folder exists
if [ -d ".next" ]; then
    echo "✅ .next folder created: $(du -sh .next | cut -f1)"
else
    echo "❌ .next folder not found!"
    exit 1
fi

echo "✅ Frontend build complete"
cd "$SCRIPT_DIR"

# ============================================
# 4. SUCCESS
# ============================================
echo ""
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║          ✅ FULL STACK BUILD SUCCESSFUL! ✅                  ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
echo "🐍 Backend:  Django + Gunicorn ✅"
echo "⚛️  Frontend: Next.js ✅"
echo "📦 Node.js:  $(node --version) ✅"
echo ""

