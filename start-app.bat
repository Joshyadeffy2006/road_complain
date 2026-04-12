@echo off
REM Check if MongoDB is running
echo Checking MongoDB status...
netstat -ano | findstr :27017 >nul
if %errorlevel% neq 0 (
    echo MongoDB is not running. Attempting to start...
    net start MongoDB
    timeout /t 2
) else (
    echo MongoDB is already running.
)

REM Check if server dependencies are installed
if not exist "server\node_modules" (
    echo Installing server dependencies...
    cd server
    call npm install
    cd ..
)

REM Check if frontend dependencies are installed
if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm install
)

REM Start the backend server
echo Starting backend server...
start "Backend Server" cmd /k "cd server && node index.js"

REM Wait a bit for server to start
timeout /t 3

REM Start the frontend
echo Starting frontend...
call npm run dev

pause
