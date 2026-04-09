@echo off
setlocal enabledelayedexpansion

echo ============================================
echo    Webhook Tester - Startup Script
echo ============================================
echo.

:: Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker is not running. Please start Docker Desktop first.
    pause
    exit /b 1
)

echo [OK] Docker is running
echo.

:: Default port
set "WEB_PORT=8888"

:: Check if port 8888 is in use
netstat -ano | findstr ":8888 " | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 (
    echo [WARNING] Port 8888 is already in use.
    echo [INFO] Trying port 9000...
    set "WEB_PORT=9000"
    
    netstat -ano | findstr ":9000 " | findstr "LISTENING" >nul 2>&1
    if not errorlevel 1 (
        echo [ERROR] Ports 8888 and 9000 are both in use.
        echo.
        echo Please free up a port or set NGINX_PORT environment variable.
        pause
        exit /b 1
    )
)

echo [INFO] Using port !WEB_PORT!
echo.

:: Check if .env file exists, if not copy from .env.example
if not exist ".env" (
    echo [INFO] Creating .env file from .env.example...
    copy .env.example .env >nul
    echo [OK] .env file created
) else (
    echo [OK] .env file exists
)

:: Create necessary directories
if not exist "database" mkdir database
if not exist "bootstrap\cache" mkdir bootstrap\cache
if not exist "storage\app\public" mkdir storage\app\public
if not exist "storage\framework\cache\data" mkdir storage\framework\cache\data
if not exist "storage\framework\sessions" mkdir storage\framework\sessions
if not exist "storage\framework\testing" mkdir storage\framework\testing
if not exist "storage\framework\views" mkdir storage\framework\views
if not exist "storage\logs" mkdir storage\logs

:: Create .gitignore files for storage directories
echo * > storage\app\.gitignore 2>nul
echo !.gitignore >> storage\app\.gitignore 2>nul
echo * > storage\framework\.gitignore 2>nul
echo !.gitignore >> storage\framework\.gitignore 2>nul
echo * > bootstrap\cache\.gitignore 2>nul
echo !.gitignore >> bootstrap\cache\.gitignore 2>nul

:: Stop any existing containers first
echo [INFO] Stopping any existing containers...
docker-compose down >nul 2>&1

echo.
echo [INFO] Building and starting Docker containers...
echo.

:: Set environment variable for docker-compose and start
set "NGINX_PORT=!WEB_PORT!"
docker-compose up -d --build

if errorlevel 1 (
    echo.
    echo [ERROR] Failed to start Docker containers
    echo.
    echo Try: docker-compose down --volumes
    pause
    exit /b 1
)

echo.
echo [INFO] Waiting for containers to be ready...
timeout /t 8 /nobreak >nul

:: Install Composer dependencies (with retry logic)
echo.
echo [INFO] Installing Composer dependencies...
echo [INFO] This may take a few minutes on first run...

:: First try with --no-dev to get core dependencies
docker-compose exec -T app composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader 2>nul
if errorlevel 1 (
    echo [WARNING] First attempt failed, retrying with increased timeout...
    docker-compose exec -T app composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader
)

:: Then install dev dependencies
echo [INFO] Installing dev dependencies...
docker-compose exec -T app composer install --no-interaction --prefer-dist --optimize-autoloader 2>nul

:: Generate app key
echo.
echo [INFO] Generating application key...
docker-compose exec -T app php artisan key:generate --no-interaction --force 2>nul

:: Set permissions
docker-compose exec -T app chmod -R 775 storage bootstrap/cache 2>nul
docker-compose exec -T app chown -R www-data:www-data storage bootstrap/cache 2>nul

:: Clear cache
docker-compose exec -T app php artisan config:clear 2>nul
docker-compose exec -T app php artisan cache:clear 2>nul

:: Build frontend
echo.
echo [INFO] Installing npm dependencies and building frontend...
call npm install >nul 2>&1
call npm run build

echo.
echo ============================================
echo    Webhook Tester is now running!
echo ============================================
echo.
echo    Web Application:  http://localhost:!WEB_PORT!
echo    WebSocket Server: ws://localhost:6001
echo.
echo    To stop: run stop.bat
echo ============================================
echo.

:: Open browser
start http://localhost:!WEB_PORT!

pause
