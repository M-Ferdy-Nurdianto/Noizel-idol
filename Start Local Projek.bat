@echo off
setlocal enabledelayedexpansion

echo ==============================================
echo           Starting Noize Local Dev
echo ==============================================
echo.

:: [0/5] Mendeteksi Package Manager (memprioritaskan pnpm)
where pnpm >nul 2>&1
if %errorlevel% equ 0 (
    set "PKG_MGR=pnpm"
    set "RUN_DEV=pnpm run dev:pnpm"
    echo Package manager terdeteksi: PNPM (Direkomendasikan)
) else (
    set "PKG_MGR=npm"
    set "RUN_DEV=npm run dev"
    echo Package manager terdeteksi: NPM
)
echo.

echo [1/3] Checking Dependencies...
if not exist "node_modules\" (
    echo Menginstall root dependencies menggunakan !PKG_MGR!...
    call !PKG_MGR! install
)
if not exist "frontend\node_modules\" (
    echo Menginstall frontend dependencies menggunakan !PKG_MGR!...
    cd frontend
    call !PKG_MGR! install
    cd ..
)
if not exist "backend\node_modules\" (
    echo Menginstall backend dependencies menggunakan !PKG_MGR!...
    cd backend
    call !PKG_MGR! install
    cd ..
)

echo.
echo [2/3] Starting Web Development Server (Frontend ^& Backend) via !PKG_MGR!...
start "Noize Servers (!PKG_MGR!)" cmd /k "!RUN_DEV!"

echo.
echo [3/3] Opening Web in Default Browser...
timeout /t 5 /nobreak >nul

start "" "http://localhost:3000"

echo.
echo ==============================================
echo All Noize services started successfully using !PKG_MGR!!
echo - Frontend : http://localhost:3000
echo - Backend  : http://localhost:5000/api
echo - Database : Supabase Cloud
echo ==============================================
echo You can close this window.
pause
