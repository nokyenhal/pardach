#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'pardach.settings')
django.setup()

from apps.authentication.models import CustomUser

def reset_password(username, new_password):
    try:
        user = CustomUser.objects.get(username=username)
        user.set_password(new_password)
        user.save()
        print(f'✅ رمز عبور کاربر "{username}" با موفقیت تغییر کرد!')
        return True
    except CustomUser.DoesNotExist:
        print(f'❌ کاربر "{username}" یافت نشد!')
        return False
    except Exception as e:
        print(f'❌ خطا: {e}')
        return False

if __name__ == '__main__':
    import sys
    
    if len(sys.argv) != 3:
        print('استفاده: python reset_password.py <username> <new_password>')
        print('مثال: python reset_password.py amin MyNewPassword123!')
        sys.exit(1)
    
    username = sys.argv[1]
    new_password = sys.argv[2]
    
    reset_password(username, new_password)

