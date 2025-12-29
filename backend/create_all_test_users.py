"""
اسکریپت برای ایجاد کاربران تست با نقش‌های مختلف
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'pardach.settings')
django.setup()

from apps.authentication.models import CustomUser, Role, create_default_roles

def create_all_test_users():
    # ایجاد نقش‌های پیش‌فرض
    print("Ensuring default roles exist...")
    create_default_roles()
    
    roles = [
        ('admin_user', 'admin', 'مدیر سیستم'),
        ('owner_user', 'business_owner', 'مدیر کارگاه'),
        ('set_designer_user', 'set_designer', 'ست‌بند'),
        ('designer_user', 'designer', 'طراح'),
        ('workshop_user', 'workshop', 'کارگاه'),
        ('customer_user', 'customer', 'مشتری'),
    ]
    
    password = 'test1234'
    
    for username, role_name, display_name in roles:
        role = Role.objects.get(name=role_name)
        user, created = CustomUser.objects.get_or_create(
            username=username,
            defaults={
                'email': f'{username}@example.com',
                'is_active': True,
                'current_role': role,
            }
        )
        user.set_password(password)
        user.current_role = role
        if role_name == 'admin':
            user.is_staff = True
            user.is_superuser = True
        user.save()
        
        status = "created" if created else "updated"
        print(f"User '{username}' with role '{role_name}' {status}.")

    print(f"\nAll users password: {password}")

if __name__ == '__main__':
    create_all_test_users()
