@echo off
title Mobile Shop App - Local Server
cd /d "%~dp0"
echo ==========================================================
echo   MOBILE SHOP APP  -  local server
echo ==========================================================
echo.
echo  Starting the app on this computer. KEEP THIS WINDOW OPEN.
echo.

REM find the computer's Wi-Fi / LAN address so phones can connect
setlocal enabledelayedexpansion
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
  for /f "tokens=* delims= " %%b in ("%%a") do set IP=%%b
)

echo  On this computer:  http://localhost:8080
if defined IP echo  On your phone:    http://!IP!:8080
echo.
echo  Connect the phone to the SAME Wi-Fi, then open the link above.
echo  Press Ctrl+C to stop the server.
echo.
timeout /t 3 >nul
start "" http://localhost:8080

where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 8080
) else (
  where py >nul 2>nul
  if %errorlevel%==0 (
    py -m http.server 8080
  ) else (
    echo  Python was not found on this computer.
    echo  Easiest alternative: double-click shop-app-standalone.html
    echo  and use the file directly, or ask for a free web link.
    pause
  )
)
