@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
  py -3 server.py --open
) else (
  python server.py --open
)
if errorlevel 1 (
  echo Could not start. Install Python 3.10+ or check port 8000.
  pause
)
