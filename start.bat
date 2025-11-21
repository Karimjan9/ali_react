@echo off
REM SkillSwap - Full Stack Starter Script (Windows)
REM Bu script frontend va backendni birga ishga tushiradi

echo ====================================================================
echo           ^🚀 SkillSwap - FULL STACK LAUNCHER 🚀
echo ====================================================================
echo.

REM Check if backend virtual environment exists
if not exist "backend\venv" (
    echo [ERROR] Backend virtual environment topilmadi!
    echo Yaratish uchun: cd backend ^&^& python -m venv venv
    pause
    exit /b 1
)

REM Check if frontend node_modules exists
if not exist "frontend\node_modules" (
    echo [ERROR] Frontend dependencies topilmadi!
    echo O'rnatish uchun: cd frontend ^&^& npm install
    pause
    exit /b 1
)

echo ----------------------------------------------------------------
echo [INFO] Backend serverni ishga tushirish (Port 8000)...
echo ----------------------------------------------------------------

REM Start backend
cd backend
call venv\Scripts\activate.bat
start "SkillSwap Backend" cmd /k "python manage.py runserver"
cd ..

timeout /t 3 /nobreak >nul

echo.
echo ----------------------------------------------------------------
echo [INFO] Frontend serverni ishga tushirish (Port 3000)...
echo ----------------------------------------------------------------

REM Start frontend
cd frontend
start "SkillSwap Frontend" cmd /k "npm run dev"
cd ..

echo.
echo ====================================================================
echo           ✨ SkillSwap MUVAFFAQIYATLI ISHGA TUSHDI! ✨
echo ====================================================================
echo.
echo 🌐 Frontend:  http://localhost:3000
echo 🔧 Backend:   http://localhost:8000
echo 📚 API Docs:  http://localhost:8000/api/docs/
echo 👨‍💼 Admin:     http://localhost:8000/admin/
echo.
echo ----------------------------------------------------------------
echo ⚠️  TO'XTATISH: Har bir terminal oynasida Ctrl+C bosing
echo ----------------------------------------------------------------
echo.
pause

