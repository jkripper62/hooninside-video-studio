@echo off
cd /d "%~dp0"
echo Starting Hooninside Video Studio on http://localhost:4321 ...
start "" http://localhost:4321
node server.js
pause
