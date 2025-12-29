@echo off
echo Starting Celery Beat...
cd /d "%~dp0"
python start_celery_beat.py
pause
