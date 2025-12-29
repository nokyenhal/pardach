"""
دستور Django برای ایجاد نقش‌های پیش‌فرض
"""

from django.core.management.base import BaseCommand
from apps.authentication.models import create_default_roles


class Command(BaseCommand):
    help = 'ایجاد نقش‌های پیش‌فرض سیستم'

    def handle(self, *args, **options):
        self.stdout.write('شروع ایجاد نقش‌های پیش‌فرض...')
        
        try:
            create_default_roles()
            self.stdout.write(
                self.style.SUCCESS('نقش‌های پیش‌فرض با موفقیت ایجاد شدند')
            )
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f'خطا در ایجاد نقش‌ها: {str(e)}')
            )
