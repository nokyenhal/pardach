from django.apps import AppConfig


class TemplateAppConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.template_app"
    verbose_name = "قالب‌ها و طراحی"

    def ready(self):
        from .placement import signals  # noqa