@echo off
echo Starting All Services...

echo Starting Redis...
start "Redis" cmd /k "redis-server"

echo Starting Celery Worker...
start "Celery Worker" cmd /k "python start_celery_worker.bat"

echo Starting Celery Beat...
start "Celery Beat" cmd /k "python start_celery_beat.bat"

echo Starting Django Server...
start "Django Server" cmd /k "python manage.py runserver"

echo All services started!
pause
