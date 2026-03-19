@echo off
REM Setup script for web interface (Windows)

echo ========================================
echo Web Interface Setup
echo ========================================
echo.

REM Check Node.js
echo Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo Node.js found: 
node --version
echo.

REM Setup Backend
echo ========================================
echo Setting up Backend...
echo ========================================
cd backend

echo Installing backend dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)

echo Creating .env file...
if not exist .env (
    copy .env.example .env
    echo .env file created. Please review and update if needed.
) else (
    echo .env file already exists.
)

cd ..
echo.

REM Setup Frontend
echo ========================================
echo Setting up Frontend...
echo ========================================
cd frontend

echo Installing frontend dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b 1
)

cd ..
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo To start the application:
echo.
echo 1. Start Backend (Terminal 1):
echo    cd web\backend
echo    npm start
echo.
echo 2. Start Frontend (Terminal 2):
echo    cd web\frontend
echo    npm start
echo.
echo 3. Open browser:
echo    http://localhost:3000
echo.
pause
