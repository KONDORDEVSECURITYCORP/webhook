@echo off
setlocal enabledelayedexpansion

echo ============================================
echo    Webhook Tester - Cleanup Script
echo ============================================
echo.
echo This will:
echo   - Stop all containers
echo   - Remove containers, networks, and volumes
echo   - Remove Docker images
echo   - Delete vendor folder
echo   - Delete node_modules folder
echo   - Delete build artifacts
echo.
echo ============================================
echo.

set /p confirm="Are you sure you want to continue? (Y/N): "
if /i not "%confirm%"=="Y" (
    echo.
    echo Cancelled.
    pause
    exit /b 0
)

echo.
echo [1/6] Stopping containers...
docker-compose down >nul 2>&1
echo      Done.

echo.
echo [2/6] Removing containers, networks, and volumes...
docker-compose down --volumes --remove-orphans >nul 2>&1
echo      Done.

echo.
echo [3/6] Removing Docker images...
docker rmi webhook-app webhook-reverb >nul 2>&1
echo      Removed project images.

set /p removeBase="Remove base images (redis, nginx)? (Y/N): "
if /i "%removeBase%"=="Y" (
    docker rmi redis:7-alpine nginx:alpine >nul 2>&1
    echo      Removed base images.
)

docker image prune -f >nul 2>&1
echo      Done.

echo.
echo [4/6] Deleting vendor folder...
if exist "vendor" (
    rmdir /s /q vendor
    echo      Deleted vendor/
) else (
    echo      vendor/ not found, skipping.
)

echo.
echo [5/6] Deleting node_modules folder...
if exist "node_modules" (
    rmdir /s /q node_modules
    echo      Deleted node_modules/
) else (
    echo      node_modules/ not found, skipping.
)

echo.
echo [6/6] Deleting build artifacts...
if exist "public\build" (
    rmdir /s /q public\build
    echo      Deleted public/build/
) else (
    echo      public/build/ not found, skipping.
)

if exist "storage\logs\*.log" (
    del /q storage\logs\*.log 2>nul
    echo      Cleared logs.
)

if exist "storage\framework\cache\data\*" (
    del /q /s storage\framework\cache\data\* 2>nul
    echo      Cleared cache.
)

if exist "storage\framework\views\*" (
    del /q storage\framework\views\* 2>nul
    echo      Cleared compiled views.
)

if exist "storage\framework\sessions\*" (
    del /q storage\framework\sessions\* 2>nul
    echo      Cleared sessions.
)

echo.
echo ============================================
echo    Cleanup complete!
echo ============================================
echo.
echo To reinstall, run: run.bat
echo.

pause
