from django.apps import AppConfig

class WorkshopConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.workshop"

    def ready(self):
        from . import signals  # noqa
