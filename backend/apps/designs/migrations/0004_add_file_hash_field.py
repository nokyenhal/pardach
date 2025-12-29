# Generated migration for file_hash field

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('designs', '0003_create_default_tags'),
    ]

    operations = [
        migrations.AddField(
            model_name='design',
            name='file_hash',
            field=models.CharField(blank=True, db_index=True, max_length=64, null=True, unique=True, verbose_name='هش فایل'),
        ),
    ]

