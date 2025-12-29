from django.apps import AppConfig


class ReportingConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.reporting"
    verbose_name = "گزارش‌گیری"
    
    def ready(self):
        """Import signal handlers when the app is ready."""
        try:
            import apps.reporting.signals
        except ImportError:
            pass
