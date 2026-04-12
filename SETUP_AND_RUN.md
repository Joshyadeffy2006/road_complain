# Setup and Run Guide - Road Damage App

## Prerequisites
- Node.js installed
- MongoDB installed locally (or MongoDB Community Server)

## Step 1: Install MongoDB (if not already installed)
1. Download from: https://www.mongodb.com/try/download/community
2. Install with default settings
3. MongoD service should start automatically

## Step 2: Verify MongoDB is Running
Open PowerShell and run:
```powershell
# Windows: Check if MongoDB is running
Get-Service MongoDB
# Or check port 27017
netstat -ano | findstr :27017
```

If MongoDB isn't running:
```powershell
# Start MongoDB service
net start MongoDB
# Or if using older version:
Start-Service MongoDB
```

## Step 3: Install Backend Dependencies
```bash
cd server
npm install
```

## Step 4: Install Frontend Dependencies
```bash
cd ..
npm install
```

## Step 5: Start the Backend Server
```bash
cd server
node index.js
```
Expected output: `Connected to MongoDB`

## Step 6: Start the Frontend (in another terminal)
```bash
npm run dev
```

## Step 7: Test Registration & Login
- Open http://localhost:5173 (Vite default port)
- Register a new account
- Login with your credentials

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Start MongoDB service or install it

### Server won't start
**Solution:** Check if port 5000 is already in use
```powershell
netstat -ano | findstr :5000
# Kill the process using the port
taskkill /PID [PID_NUMBER] /F
```

### Dependencies missing
```bash
npm install
```

### Still not working?
Clear everything and reinstall:
```bash
# Backend
cd server
rm -r node_modules package-lock.json
npm install

# Frontend
cd ..
rm -r node_modules package-lock.json
npm install
```
