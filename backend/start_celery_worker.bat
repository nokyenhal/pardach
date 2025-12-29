@echo off
echo Starting Celery Worker...
cd /d "%~dp0"
python start_celery.py worker --loglevel=info --concurrency=4
pause
