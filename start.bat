@echo off
cd /d "%~dp0"

if not exist node_modules (
  echo Installing dependencies...
  call npm install
)

echo.
echo Starting TableTrek at http://localhost:5173
echo Press Ctrl+C to stop.
echo.
start "" http://localhost:5173
call npm run dev
