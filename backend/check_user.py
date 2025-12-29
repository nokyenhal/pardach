#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'pardach.settings')
django.setup()

from apps.authentication.models import CustomUser

user = CustomUser.objects.filter(username='amin').first()
if user:
    print(f'User found: {user.username}')
    print(f'Is superuser: {user.is_superuser}')
    print(f'Is active: {user.is_active}')
    print(f'Has role: {user.current_role}')
else:
    print('User not found')

