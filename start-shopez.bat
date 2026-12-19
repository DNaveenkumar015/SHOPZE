@echo off
title ShopEZ - Full Stack Launcher
echo ============================================
echo   ShopEZ E-Commerce & Inventory System
echo ============================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERROR] Node.js is not installed or not in PATH.
  echo Please install Node.js v20.19+ first, then re-run this script.
  pause
  exit /b 1
)

echo [1/4] Installing server dependencies...
cd /d "%~dp0server"
call npm install
if %errorlevel% neq 0 (
  echo [ERROR] Server npm install failed.
  pause
  exit /b 1
)

echo [2/4] Seeding MongoDB database...
call npm run seed

echo [3/4] Installing client dependencies...
cd /d "%~dp0client"
call npm install
if %errorlevel% neq 0 (
  echo [ERROR] Client npm install failed.
  pause
  exit /b 1
)

echo [4/4] Starting ShopEZ Server (port 5000) and Client (port 5173)...
start "ShopEZ Server" cmd /k "cd /d "%~dp0server" && npm run dev"
start "ShopEZ Client" cmd /k "cd /d "%~dp0client" && npm run dev"

echo.
echo ShopEZ is starting!
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:5000
echo.
pause
