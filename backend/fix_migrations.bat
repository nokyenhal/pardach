@echo off
set "VENV_PYTHON=D:\Gpt engeeneir\TarhTojihi\.venv\Scripts\python.exe"
"%VENV_PYTHON%" manage.py makemigrations communication
"%VENV_PYTHON%" manage.py migrate communication
