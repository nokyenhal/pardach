@echo off
echo Creating test user...
cd /d "%~dp0"
python manage.py create_test_user
pause

