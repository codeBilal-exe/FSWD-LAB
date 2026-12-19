@echo off
setlocal
title Northstar Lab 12 - Backend

pushd "%~dp0backend" >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Could not open the LAB-12\backend folder.
  pause
  exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
  set "FAIL_STEP=Node.js was not found on PATH. Install Node.js 18 or newer, then reopen this window."
  goto :failed
)
where npm >nul 2>&1
if errorlevel 1 (
  set "FAIL_STEP=npm was not found on PATH. Reinstall Node.js with npm and reopen this window."
  goto :failed
)
for /f "delims=" %%V in ('node --version') do set "NODE_VERSION=%%V"
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 18 ? 0 : 1)" >nul 2>&1
if errorlevel 1 (
  set "FAIL_STEP=The backend requires Node.js 18 or newer. Detected %NODE_VERSION%."
  goto :failed
)
if not exist "package.json" (
  set "FAIL_STEP=backend/package.json is missing. The LAB-12 folder may be incomplete."
  goto :failed
)
if not exist "package-lock.json" (
  set "FAIL_STEP=backend/package-lock.json is missing. Restore the backend lock file before starting."
  goto :failed
)

if not exist "node_modules\@nestjs\cli\bin\nest.js" (
  echo [INFO] Installing backend dependencies...
  call npm ci
  if errorlevel 1 (
    set "FAIL_STEP=Backend dependency installation failed. Check the npm output and network connection."
    goto :failed
  )
)

echo [INFO] Checking backend\.env setup...
echo [INFO] Passwords are hidden while typing. Enter each requested password and press Enter.
call npm run setup:env
if errorlevel 1 (
  set "FAIL_STEP=Could not configure backend\.env. Run this launcher in an interactive terminal and check .env.example."
  goto :failed
)

findstr /x /c:"DB_PASSWORD=your-postgres-password" ".env" >nul 2>&1
if not errorlevel 1 (
  set "FAIL_STEP=backend\.env still has the sample DB_PASSWORD. Set DB_PASSWORD, JWT_SECRET, and ADMIN_PASSWORD, then run this file again."
  goto :failed
)
findstr /x /c:"JWT_SECRET=replace-this-with-a-long-random-secret" ".env" >nul 2>&1
if not errorlevel 1 (
  set "FAIL_STEP=backend\.env still has the sample JWT_SECRET. Set a long random JWT_SECRET, then run this file again."
  goto :failed
)
findstr /x /c:"ADMIN_PASSWORD=ChangeThisAdminPassword123!" ".env" >nul 2>&1
if not errorlevel 1 (
  set "FAIL_STEP=backend\.env still has the sample ADMIN_PASSWORD. Choose an admin password, then run this file again."
  goto :failed
)

echo [INFO] Applying the PostgreSQL migration. This creates the database and starter catalogue if needed...
call npm run db:migrate
if errorlevel 1 (
  set "FAIL_STEP=Database migration failed. Confirm PostgreSQL is running and the DB_* values in backend\.env are correct."
  goto :failed
)

echo [INFO] Checking the PostgreSQL connection...
call npm run db:check
if errorlevel 1 (
  set "FAIL_STEP=Database connection check failed. Check PostgreSQL, DB_HOST, DB_PORT, DB_NAME, DB_USER, and DB_PASSWORD."
  goto :failed
)

echo.
echo [INFO] API starting at http://localhost:3002/api
echo [INFO] Press Ctrl+C to stop the backend.
call npm run start:dev
if errorlevel 1 (
  set "FAIL_STEP=Backend stopped with an error. Check the NestJS output above and confirm port 3002 is available."
  goto :failed
)
echo [INFO] Backend stopped.
popd
pause
exit /b 0

:failed
echo.
echo [ERROR] %FAIL_STEP%
popd
pause
exit /b 1
