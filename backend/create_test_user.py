"""
اسکریپت برای ایجاد کاربر تست
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'pardach.settings')
django.setup()

from apps.authentication.models import CustomUser, Role, create_default_roles

def create_test_user():
    # ایجاد نقش‌های پیش‌فرض اگر وجود ندارند
    if not Role.objects.exists():
        print("Creating default roles...")
        create_default_roles()
    
    # بررسی وجود کاربر
    username = 'admin123'
    password = 'admin123'
    
    user = CustomUser.objects.filter(username=username).first()
    if user:
        print(f"User '{username}' already exists.")
        # بروزرسانی رمز عبور
        user.set_password(password)
        user.is_active = True
        user.is_staff = True
        user.save()
        print(f"Password updated for user '{username}'")
    else:
        # دریافت یا ایجاد نقش customer
        role = Role.objects.filter(name='customer').first()
        if not role:
            role, _ = Role.objects.get_or_create(
                name='customer',
                defaults={
                    'display_name': 'مشتری',
                    'description': 'ایجاد و مدیریت سفارشات شخصی',
                    'can_create_orders': True,
                }
            )
        
        # ایجاد کاربر
        user = CustomUser.objects.create_user(
            username=username,
            password=password,
            email='admin@example.com',
            is_active=True,
            is_staff=True,
            current_role=role
        )
        print(f"User '{username}' created successfully!")
    
    print(f"\nLogin credentials:")
    print(f"Username: {username}")
    print(f"Password: {password}")
    print(f"Active: {user.is_active}")
    print(f"Staff: {user.is_staff}")

if __name__ == '__main__':
    create_test_user()

