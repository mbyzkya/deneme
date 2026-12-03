@echo off
cd /d "%~dp0"
python --version >nul 2>nul
if errorlevel 1 (
  echo Python was not found. Opening the site in offline mode instead.
  echo To save orders on disk, install Python from https://www.python.org/downloads/ and tick "Add Python to PATH".
  start "" "%~dp0index.html"
  pause
  exit /b
)
start "" cmd /c "timeout /t 2 >nul & start http://127.0.0.1:8000/"
python server.py
pause
