@echo off
cd /d "%~dp0"
cd backend

REM Use the backend-local virtual environment
venv\Scripts\python.exe secure_app.py
pause
