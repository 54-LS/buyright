@echo off
chcp 65001 >nul 2>nul
setlocal EnableDelayedExpansion
title BuyRight - One-click Dev Startup

cd /d "%~dp0"
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
set "BE_PORT=3002"
set "FE_PORT=5173"

echo ============================================================
echo   BuyRight frontend and backend startup
echo   Project: %ROOT%
echo ============================================================
echo.

if not exist "%ROOT%\package.json" (
  echo [ERROR] Root package.json was not found.
  goto :fail
)
if not exist "%ROOT%\server\package.json" (
  echo [ERROR] server\package.json was not found.
  goto :fail
)

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found. Install Node.js LTS and try again.
  goto :fail
)
where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm was not found. Check your Node.js installation.
  goto :fail
)

if not exist "%ROOT%\node_modules\.bin\vite.cmd" (
  echo [SETUP] Installing frontend dependencies...
  pushd "%ROOT%"
  call npm ci
  if errorlevel 1 (
    popd
    goto :install_failed
  )
  popd
)

if not exist "%ROOT%\server\node_modules\express\package.json" (
  echo [SETUP] Installing backend dependencies...
  pushd "%ROOT%\server"
  call npm ci
  if errorlevel 1 (
    popd
    goto :install_failed
  )
  popd
)

call :port_busy %BE_PORT%
if defined BUSY_PID (
  echo [ERROR] Backend port %BE_PORT% is already in use. PID: !BUSY_PID!
  goto :fail
)
call :port_busy %FE_PORT%
if defined BUSY_PID (
  echo [ERROR] Frontend port %FE_PORT% is already in use. PID: !BUSY_PID!
  goto :fail
)

if not exist "%ROOT%\server\.env" (
  echo [INFO] server\.env was not found. Backend will use local mock mode.
  echo        To use Kimi, copy server\.env.example to server\.env and add your API key.
  echo.
)

echo [START] Starting backend on port %BE_PORT%...
start "BuyRight Backend :%BE_PORT%" /D "%ROOT%\server" cmd /k "chcp 65001 & npm run dev"

ping -n 3 127.0.0.1 >nul

echo [START] Starting frontend on port %FE_PORT%...
start "BuyRight Frontend :%FE_PORT%" /D "%ROOT%" cmd /k "chcp 65001 & npm run dev"

echo.
echo [CHECK] Waiting for the backend...
call :wait_port %BE_PORT% 20
if defined PORT_UP (
  echo   Backend is listening on port %BE_PORT%.
) else (
  echo   [WARN] Backend did not listen in time. Check its terminal for errors.
)

echo [CHECK] Waiting for the frontend...
call :wait_port %FE_PORT% 45
if defined PORT_UP (
  echo   Frontend is listening on port %FE_PORT%.
) else (
  echo   [WARN] Frontend did not listen in time. Check its terminal for errors.
)

echo.
echo ============================================================
echo   Startup check complete
echo.
echo   Frontend: http://localhost:%FE_PORT%
echo   Backend:  http://localhost:%BE_PORT%
echo   Health:   http://localhost:%BE_PORT%/api/health
echo.
echo   Close the backend and frontend terminal windows to stop the services.
echo   Press any key to close this launcher window.
echo ============================================================
pause >nul
exit /b 0

:install_failed
echo [ERROR] Dependency installation failed. Check the npm output and try again.
goto :fail

:fail
echo.
echo ------------------------------------------------------------
echo Startup stopped. Resolve the error above, then run this file again.
echo ------------------------------------------------------------
pause
exit /b 1

:port_busy
set "BUSY_PID="
for /f "tokens=5" %%p in ('netstat -ano ^| findstr /R /C:":%~1 .*LISTENING"') do set "BUSY_PID=%%p"
exit /b 0

:wait_port
set "PORT_UP="
for /l %%n in (1,1,%~2) do (
  if not defined PORT_UP (
    call :port_busy %~1
    if defined BUSY_PID set "PORT_UP=1"
    if not defined PORT_UP ping -n 2 127.0.0.1 >nul
  )
)
exit /b 0
