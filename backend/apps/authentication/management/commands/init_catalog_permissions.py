"""
Management command for initializing catalog permissions

Usage:
    python manage.py init_catalog_permissions

This command ensures all necessary permissions are set up.
"""

from django.core.management.base import BaseCommand
from django.contrib.auth.models import Permission, ContentType
from apps.authentication.models import Role
from apps.designs.models import Design, Tag, DesignCategory, Family


class Command(BaseCommand):
    help = 'Initialize catalog permissions for roles'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Starting catalog permissions initialization...'))
        
        # Create Django permissions if needed
        content_types = {
            'design': ContentType.objects.get_for_model(Design),
            'tag': ContentType.objects.get_for_model(Tag),
            'category': ContentType.objects.get_for_model(DesignCategory),
            'family': ContentType.objects.get_for_model(Family),
        }
        
        permissions_to_create = [
            ('view_design', 'Can view design', 'design'),
            ('add_design', 'Can add design', 'design'),
            ('change_design', 'Can change design', 'design'),
            ('delete_design', 'Can delete design', 'design'),
            
            ('view_tag', 'Can view tag', 'tag'),
            ('add_tag', 'Can add tag', 'tag'),
            ('change_tag', 'Can change tag', 'tag'),
            ('delete_tag', 'Can delete tag', 'tag'),
            
            ('view_designcategory', 'Can view category', 'category'),
            ('add_designcategory', 'Can add category', 'category'),
            ('change_designcategory', 'Can change category', 'category'),
            ('delete_designcategory', 'Can delete category', 'category'),
            
            ('view_family', 'Can view family', 'family'),
            ('add_family', 'Can add family', 'family'),
            ('change_family', 'Can change family', 'family'),
            ('delete_family', 'Can delete family', 'family'),
        ]
        
        # Create permissions
        for codename, name, content_type_key in permissions_to_create:
            content_type = content_types[content_type_key]
            permission, created = Permission.objects.get_or_create(
                codename=codename,
                content_type=content_type,
                defaults={'name': name}
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'Created permission: {codename}'))
        
        # Assign permissions to roles
        role_permissions = {
            'admin': ['view_design', 'add_design', 'change_design', 'delete_design',
                     'view_tag', 'add_tag', 'change_tag', 'delete_tag',
                     'view_designcategory', 'add_designcategory', 'change_designcategory', 'delete_designcategory',
                     'view_family', 'add_family', 'change_family', 'delete_family'],
            
            'business_owner': ['view_design', 'add_design', 'change_design', 'delete_design',
                              'view_tag', 'add_tag', 'change_tag',
                              'view_designcategory', 'add_designcategory', 'change_designcategory',
                              'view_family', 'add_family', 'change_family'],
            
            'designer': ['view_design', 'add_design', 'change_design',
                        'view_tag', 'add_tag', 'change_tag',
                        'view_designcategory',
                        'view_family'],
            
            'workshop': ['view_design', 'view_tag', 'view_designcategory', 'view_family'],
            'operator': ['view_design', 'view_tag', 'view_designcategory', 'view_family'],
            'customer': ['view_design'],
        }
        
        for role_name, perm_codenames in role_permissions.items():
            try:
                role = Role.objects.get(name=role_name)
                
                for perm_codename in perm_codenames:
                    permission = Permission.objects.filter(codename=perm_codename).first()
                    if permission:
                        role.permissions.add(permission)
                
                role.save()
                self.stdout.write(self.style.SUCCESS(f'Updated permissions for role: {role_name}'))
            except Role.DoesNotExist:
                self.stdout.write(self.style.WARNING(f'Role {role_name} not found'))
        
        self.stdout.write(self.style.SUCCESS('Catalog permissions initialization completed!'))

