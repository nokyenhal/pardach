#!/usr/bin/env python
"""
اسکریپت شروع Celery Worker
"""
import os
import sys
import django
from pathlib import Path

# اضافه کردن مسیر پروژه به Python path
BASE_DIR = Path(__file__).resolve().parent
sys.path.append(str(BASE_DIR))

# تنظیم Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'pardach.settings')
django.setup()

# شروع Celery
from pardach.celery import app

if __name__ == '__main__':
    app.start()
