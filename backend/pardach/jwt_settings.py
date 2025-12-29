"""
تنظیمات JWT برای Django
"""

from datetime import timedelta

# JWT Settings
JWT_SECRET_KEY = 'your-secret-key-here'  # باید در production تغییر کند
JWT_ALGORITHM = 'HS256'
JWT_ACCESS_TOKEN_LIFETIME = 3600  # 1 ساعت
JWT_REFRESH_TOKEN_LIFETIME = 7 * 24 * 3600  # 7 روز

# Media Security Settings
MEDIA_SECRET_KEY = 'your-media-secret-key-here'  # باید در production تغییر کند
MEDIA_TOKEN_EXPIRY = 3600  # 1 ساعت

# Permission Settings
DEFAULT_ROLE_PERMISSIONS = {
    'admin': {
        'can_create_orders': True,
        'can_assign_set_designers': True,
        'can_approve_set_designs': True,
        'can_manage_templates': True,
        'can_view_all_orders': True,
        'can_manage_users': True,
    },
    'business_owner': {
        'can_create_orders': True,
        'can_assign_set_designers': True,
        'can_approve_set_designs': True,
        'can_manage_templates': True,
        'can_view_all_orders': False,
        'can_manage_users': False,
    },
    'set_designer': {
        'can_create_orders': False,
        'can_assign_set_designers': False,
        'can_approve_set_designs': False,
        'can_manage_templates': False,
        'can_view_all_orders': False,
        'can_manage_users': False,
    },
    'customer': {
        'can_create_orders': True,
        'can_assign_set_designers': False,
        'can_approve_set_designs': False,
        'can_manage_templates': False,
        'can_view_all_orders': False,
        'can_manage_users': False,
    },
    'operator': {
        'can_create_orders': False,
        'can_assign_set_designers': False,
        'can_approve_set_designs': False,
        'can_manage_templates': False,
        'can_view_all_orders': False,
        'can_manage_users': False,
    },
}

# Security Settings
BRUTE_FORCE_MAX_ATTEMPTS = 5
BRUTE_FORCE_TIME_WINDOW = 300  # 5 دقیقه
SESSION_TIMEOUT = 3600  # 1 ساعت

# File Upload Settings
MAX_FILE_SIZE = 100 * 1024 * 1024  # 100MB
ALLOWED_FILE_TYPES = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/svg+xml',
    'application/pdf',
    'application/postscript',
    'image/vnd.adobe.photoshop',
    'application/x-coreldraw',
    'application/zip',
    'application/x-rar-compressed',
]

# Thumbnail Settings
THUMBNAIL_SIZE = (300, 300)
THUMBNAIL_QUALITY = 85

# Email Settings
EMAIL_VERIFICATION_REQUIRED = True
PHONE_VERIFICATION_REQUIRED = False

# Logging Settings
LOG_AUTHENTICATION_ATTEMPTS = True
LOG_FILE_ACCESS = True
LOG_PERMISSION_CHECKS = True

# Cache Settings
CACHE_PERMISSIONS = True
CACHE_ROLES = True
CACHE_BUSINESS_PERMISSIONS = True
