# PowerShell script to start the Road Damage App

Write-Host "=== Road Damage App Startup ===" -ForegroundColor Green

# Step 1: Check MongoDB
Write-Host "Checking MongoDB..." -ForegroundColor Yellow
$mongoPorts = netstat -ano | Select-String ":27017"
if ($mongoPorts) {
    Write-Host "OK - MongoDB is running" -ForegroundColor Green
} else {
    Write-Host "WARNING - MongoDB is NOT running" -ForegroundColor Red
    Write-Host "Attempting to start MongoDB service..." -ForegroundColor Yellow
    try {
        Start-Service MongoDB -ErrorAction Stop
        Start-Sleep -Seconds 2
        Write-Host "OK - MongoDB started" -ForegroundColor Green
    } catch {
        Write-Host "Could not start MongoDB service. Please start manually." -ForegroundColor Red
        Write-Host "Go to Services (services.msc) and start MongoDB" -ForegroundColor Cyan
        exit
    }
}

# Step 2: Install dependencies if needed
Write-Host "=== Installing Dependencies ===" -ForegroundColor Yellow

if (-not (Test-Path "server\node_modules")) {
    Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
    Push-Location server
    npm install
    Pop-Location
    Write-Host "OK - Backend dependencies installed" -ForegroundColor Green
}

if (-not (Test-Path "node_modules")) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
    npm install
    Write-Host "OK - Frontend dependencies installed" -ForegroundColor Green
}

# Step 3: Start backend
Write-Host "=== Starting Backend ===" -ForegroundColor Yellow
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", "cd '$scriptPath\server'; node index.js"
Write-Host "OK - Backend started on port 5000" -ForegroundColor Green
Start-Sleep -Seconds 3

# Step 4: Start frontend
Write-Host "=== Starting Frontend ===" -ForegroundColor Yellow
Write-Host "Frontend will start at http://localhost:5173" -ForegroundColor Cyan
npm run dev
