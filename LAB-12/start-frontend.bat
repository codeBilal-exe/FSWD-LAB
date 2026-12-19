@echo off
setlocal
title Northstar Lab 12 - Frontend

pushd "%~dp0frontend" >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Could not open the LAB-12\frontend folder.
  pause
  exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
  set "FAIL_STEP=Node.js was not found on PATH. Install Node.js 20.19 or newer, then reopen this window."
  goto :failed
)
where npm >nul 2>&1
if errorlevel 1 (
  set "FAIL_STEP=npm was not found on PATH. Reinstall Node.js with npm and reopen this window."
  goto :failed
)
for /f "delims=" %%V in ('node --version') do set "NODE_VERSION=%%V"
node -e "const v=process.versions.node.split('.').map(Number);const ok=(v[0]===20&&v[1]>=19)||(v[0]===22&&v[1]>=12)||v[0]>22;process.exit(ok?0:1)" >nul 2>&1
if errorlevel 1 (
  set "FAIL_STEP=Vite 8 requires Node.js 20.19+ or 22.12+. Detected %NODE_VERSION%."
  goto :failed
)
if not exist "package.json" (
  set "FAIL_STEP=frontend/package.json is missing. The LAB-12 folder may be incomplete."
  goto :failed
)
if not exist "package-lock.json" (
  set "FAIL_STEP=frontend/package-lock.json is missing. Restore the frontend lock file before starting."
  goto :failed
)

if not exist "node_modules\vite\bin\vite.js" (
  echo [INFO] Installing frontend dependencies...
  call npm ci
  if errorlevel 1 (
    set "FAIL_STEP=Frontend dependency installation failed. Check the npm output and network connection."
    goto :failed
  )
)

if not exist ".env" (
  if not exist ".env.example" (
    set "FAIL_STEP=frontend/.env.example is missing, so the API URL cannot be configured."
    goto :failed
  )
  echo [INFO] Creating frontend\.env with the default API URL...
  copy /y ".env.example" ".env" >nul
  if errorlevel 1 (
    set "FAIL_STEP=Could not create frontend\.env. Check folder permissions."
    goto :failed
  )
)

echo.
echo [INFO] Frontend starting. Vite will print the local URL below.
echo [INFO] Confirm the backend is running at http://localhost:3002/api.
echo [INFO] Press Ctrl+C to stop the frontend.
call npm run dev -- --host 127.0.0.1
if errorlevel 1 (
  set "FAIL_STEP=Frontend stopped with an error. Check the Vite output above and confirm port 5173 is available."
  goto :failed
)
echo [INFO] Frontend stopped.
popd
pause
exit /b 0

:failed
echo.
echo [ERROR] %FAIL_STEP%
popd
pause
exit /b 1
