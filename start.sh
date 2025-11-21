#!/bin/bash

# ╔═══════════════════════════════════════════════════════════════╗
# ║                                                               ║
# ║   🚀 SKILLSWAP - FULL STACK STARTER                         ║
# ║   Backend (Django) + Frontend (Next.js)                      ║
# ║                                                               ║
# ╚═══════════════════════════════════════════════════════════════╝

echo ""
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║                                                               ║"
echo "║   🚀 SKILLSWAP ISHGA TUSHMOQDA...                           ║"
echo "║                                                               ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

echo -e "${BLUE}📂 Working directory: ${NC}$SCRIPT_DIR"
echo ""

# Stop any existing processes on ports 8000 and 3000
echo -e "${YELLOW}🛑 Stopping existing processes...${NC}"

# Kill processes on port 8000 (Backend)
if lsof -ti:8000 > /dev/null 2>&1; then
    echo -e "${YELLOW}   Stopping backend on port 8000...${NC}"
    lsof -ti:8000 | xargs kill -9 2>/dev/null
    sleep 1
fi

# Kill processes on port 3000 (Frontend)
if lsof -ti:3000 > /dev/null 2>&1; then
    echo -e "${YELLOW}   Stopping frontend on port 3000...${NC}"
    lsof -ti:3000 | xargs kill -9 2>/dev/null
    sleep 1
fi

echo -e "${GREEN}✅ Ports cleared!${NC}"
echo ""

# Create logs directory
mkdir -p logs
echo -e "${BLUE}📁 Logs directory: ${NC}./logs/"
echo ""

# Start Backend
echo "═══════════════════════════════════════════════════════════════"
echo -e "${PURPLE}🔧 BACKEND (Django) STARTING...${NC}"
echo "═══════════════════════════════════════════════════════════════"

cd backend

# Check if venv exists
if [ ! -d "venv" ]; then
    echo -e "${RED}❌ Virtual environment not found!${NC}"
    echo -e "${YELLOW}Creating virtual environment...${NC}"
    python3 -m venv venv
fi

# Activate virtual environment
echo -e "${BLUE}🔄 Activating virtual environment...${NC}"
source venv/bin/activate

# Install dependencies if needed
if [ ! -f "venv/.dependencies_installed" ]; then
    echo -e "${YELLOW}📦 Installing backend dependencies...${NC}"
    pip install -r requirements.txt
    touch venv/.dependencies_installed
fi

# Run migrations (if needed)
echo -e "${BLUE}🔄 Running migrations...${NC}"
python manage.py migrate --noinput 2>&1 | tee ../logs/backend_migrate.log

# Start Django server in background
echo -e "${GREEN}✅ Starting Django server on http://localhost:8000${NC}"
nohup python manage.py runserver 0.0.0.0:8000 > ../logs/backend.log 2>&1 &
BACKEND_PID=$!

echo -e "${PURPLE}   Backend PID: ${NC}$BACKEND_PID"
echo ""

cd ..

# Wait for backend to start
echo -e "${BLUE}⏳ Waiting for backend to start...${NC}"
sleep 3

# Check if backend is running
if curl -s http://localhost:8000/api/ > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Backend is running!${NC}"
else
    echo -e "${YELLOW}⚠️  Backend starting... (may take a few more seconds)${NC}"
fi

echo ""

# Start Frontend
echo "═══════════════════════════════════════════════════════════════"
echo -e "${PURPLE}⚛️  FRONTEND (Next.js) STARTING...${NC}"
echo "═══════════════════════════════════════════════════════════════"

cd frontend

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing frontend dependencies...${NC}"
    npm install
fi

# Start Next.js dev server in background
echo -e "${GREEN}✅ Starting Next.js server on http://localhost:3000${NC}"
nohup npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!

echo -e "${PURPLE}   Frontend PID: ${NC}$FRONTEND_PID"
echo ""

cd ..

# Wait for frontend to start
echo -e "${BLUE}⏳ Waiting for frontend to start...${NC}"
sleep 5

# Check if frontend is running
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Frontend is running!${NC}"
else
    echo -e "${YELLOW}⚠️  Frontend starting... (may take a few more seconds)${NC}"
fi

echo ""
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║                                                               ║"
echo "║   ✅ SKILLSWAP ISHGA TUSHDI! 🎉                              ║"
echo "║                                                               ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
echo -e "${GREEN}🌐 SERVERLAR:${NC}"
echo -e "   ${BLUE}Backend:${NC}  http://localhost:8000"
echo -e "   ${PURPLE}Frontend:${NC} http://localhost:3000"
echo ""
echo -e "${GREEN}📋 PROCESS IDs:${NC}"
echo -e "   ${BLUE}Backend PID:${NC}  $BACKEND_PID"
echo -e "   ${PURPLE}Frontend PID:${NC} $FRONTEND_PID"
echo ""
echo -e "${GREEN}📝 LOGS:${NC}"
echo -e "   ${BLUE}Backend:${NC}  tail -f logs/backend.log"
echo -e "   ${PURPLE}Frontend:${NC} tail -f logs/frontend.log"
echo ""
echo -e "${YELLOW}⛔ TO'XTATISH UCHUN:${NC}"
echo -e "   ${RED}kill $BACKEND_PID $FRONTEND_PID${NC}"
echo -e "   ${RED}yoki: ./stop.sh${NC}"
echo ""
echo -e "${GREEN}🎊 Browserni oching:${NC} ${PURPLE}http://localhost:3000${NC}"
echo ""

# Save PIDs to file for stop script
echo "$BACKEND_PID" > .backend.pid
echo "$FRONTEND_PID" > .frontend.pid

echo -e "${BLUE}Press Ctrl+C to view logs (servers will continue running in background)${NC}"
echo ""

# Follow logs
tail -f logs/backend.log logs/frontend.log
