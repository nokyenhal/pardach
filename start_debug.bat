@echo off
echo Starting servers... > startup.log

cd backend
echo Starting backend... >> ..\startup.log
start /B python manage.py runserver 0.0.0.0:8000 > ..\backend.log 2>&1

cd ..\frontend
echo Starting frontend... >> ..\startup.log
set BROWSER=none
set REACT_APP_API_URL=http://localhost:8000/api
start /B npm start > ..\frontend.log 2>&1

echo Servers started in background. >> ..\startup.log
