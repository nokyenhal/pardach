from django.core.management.base import BaseCommand
from apps.designs.models import Design

class Command(BaseCommand):
    help = "Rebuilds thumbnails for all designs"

    def handle(self, *args, **options):
        count = 0
        for d in Design.objects.all():
            # Assuming save() creates or updates thumbnail
            d.save()
            count += 1
        self.stdout.write(self.style.SUCCESS(f"Rebuilt thumbnails for {count} designs."))
