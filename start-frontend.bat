@echo off
:: ============================================================
:: RMG Portal — Frontend Start Script
:: ============================================================
:: Starts the Vite dev server on http://localhost:5173
::
:: Prerequisites:
::   1. Node.js 18+ and npm installed
::   2. frontend\.env exists with VITE_API_BASE_URL set
::   3. Run once: npm install (inside frontend\)
:: ============================================================

cd /d "%~dp0\frontend"

if not exist ".env" (
    echo ERROR: frontend\.env not found.
    echo Copy frontend\.env.example to frontend\.env and set VITE_API_BASE_URL.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo node_modules not found. Running npm install...
    npm install
)

echo.
echo  RMG Portal Frontend
echo  ==================================================
echo  URL:    http://localhost:5173
echo  API:    %VITE_API_BASE_URL%
echo  ==================================================
echo.

npm run dev
