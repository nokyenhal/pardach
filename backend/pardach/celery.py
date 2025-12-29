import os
from celery import Celery
from django.conf import settings

# Set the default Django settings module for the 'celery' program.
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'pardach.settings')

app = Celery('pardach')

# Using a string here means the worker doesn't have to serialize
# the configuration object to child processes.
app.config_from_object('django.conf:settings', namespace='CELERY')

# Load task modules from all registered Django apps.
app.autodiscover_tasks()

# Celery Beat configuration
app.conf.beat_schedule = {
    'generate-daily-reports': {
        'task': 'apps.reporting.tasks.generate_daily_reports',
        'schedule': 60.0 * 60 * 24,  # Run daily
    },
    'cleanup-old-notifications': {
        'task': 'apps.notifications.tasks.cleanup_old_notifications',
        'schedule': 60.0 * 60 * 24,  # Run daily
    },
    'process-pending-orders': {
        'task': 'apps.orders.tasks.process_pending_orders',
        'schedule': 60.0 * 5,  # Run every 5 minutes
    },
}

app.conf.timezone = 'Asia/Tehran'

@app.task(bind=True)
def debug_task(self):
    print(f'Request: {self.request!r}')
