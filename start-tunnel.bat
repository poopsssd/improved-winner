@echo off
echo Starting Bubbsters Proxy with Cloudflare Tunnel...
echo.

REM Check if cloudflared is installed
where cloudflared >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: cloudflared is not installed!
    echo Please install it first:
    echo   winget install --id Cloudflare.cloudflared
    echo.
    pause
    exit /b 1
)

REM Start the proxy server in background
echo Starting proxy server on port 8080...
start "Bubbsters Proxy" cmd /k "npm start"

timeout /t 3 /nobreak >nul

REM Start cloudflared tunnel
echo.
echo Starting Cloudflare Tunnel...
echo This will give you a public HTTPS URL to use as your proxy.
echo.
cloudflared tunnel --url http://localhost:8080

pause
