@echo off
setlocal
cd /d "%~dp0"
where npm.cmd >nul 2>nul || (echo Install Node.js 24 with npm first. & pause & exit /b 1)
call npm.cmd run demo:windows
if errorlevel 1 pause
