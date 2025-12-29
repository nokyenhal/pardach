# Generated migration for default tags

from django.db import migrations
from django.utils.text import slugify


def create_default_tags(apps, schema_editor):
    Tag = apps.get_model('designs', 'Tag')
    
    default_tags = [
        'دکوک(موسم)',
        'پلیواری',
        'بنارسی',
        'مرچوک',
        'باغبهار',
        'آینه',
    ]
    
    for tag_name in default_tags:
        # بررسی وجود تگ با همان نام
        if Tag.objects.filter(name=tag_name).exists():
            continue
        
        # محاسبه slug
        base_slug = slugify(tag_name)
        
        # اگر slug خالی است یا None، از نام استفاده کن
        if not base_slug:
            base_slug = tag_name.lower().replace(' ', '-')[:120]
        
        # بررسی تکراری بودن slug و ایجاد slug منحصر به فرد
        slug = base_slug
        counter = 1
        while Tag.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{counter}"[:120]
            counter += 1
        
        # ایجاد تگ
        try:
            Tag.objects.create(name=tag_name, slug=slug)
            print(f'Created default tag: {tag_name}')
        except Exception as e:
            print(f'Error creating tag {tag_name}: {e}')


def remove_default_tags(apps, schema_editor):
    Tag = apps.get_model('designs', 'Tag')
    
    default_tags = [
        'دکوک(موسم)',
        'پلیواری',
        'بنارسی',
        'مرچوک',
        'باغبهار',
        'آینه',
    ]
    
    Tag.objects.filter(name__in=default_tags).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('designs', '0002_add_featured_archived_fields'),
    ]

    operations = [
        migrations.RunPython(create_default_tags, remove_default_tags),
    ]

