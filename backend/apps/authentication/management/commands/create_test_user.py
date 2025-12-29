"""
دستور Django برای ایجاد کاربر تست
"""
from django.core.management.base import BaseCommand
from apps.authentication.models import CustomUser, Role, create_default_roles


class Command(BaseCommand):
    help = 'ایجاد کاربر تست برای لاگین'

    def add_arguments(self, parser):
        parser.add_argument(
            '--username',
            type=str,
            default='admin123',
            help='نام کاربری (پیش‌فرض: admin123)',
        )
        parser.add_argument(
            '--password',
            type=str,
            default='admin123',
            help='رمز عبور (پیش‌فرض: admin123)',
        )

    def handle(self, *args, **options):
        username = options['username']
        password = options['password']
        
        # ایجاد نقش‌های پیش‌فرض اگر وجود ندارند
        if not Role.objects.exists():
            self.stdout.write('Creating default roles...')
            create_default_roles()
        
        # بررسی وجود کاربر
        user = CustomUser.objects.filter(username=username).first()
        if user:
            self.stdout.write(self.style.WARNING(f"User '{username}' already exists. Updating password..."))
            user.set_password(password)
            user.is_active = True
            user.is_staff = True
            user.save()
            self.stdout.write(self.style.SUCCESS(f"Password updated for user '{username}'"))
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
                email=f'{username}@example.com',
                is_active=True,
                is_staff=True,
                current_role=role
            )
            self.stdout.write(self.style.SUCCESS(f"User '{username}' created successfully!"))
        
        self.stdout.write(self.style.SUCCESS(f"\nLogin credentials:"))
        self.stdout.write(f"  Username: {username}")
        self.stdout.write(f"  Password: {password}")
        self.stdout.write(f"  Active: {user.is_active}")
        self.stdout.write(f"  Staff: {user.is_staff}")

