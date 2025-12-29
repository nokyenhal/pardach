"""
Permission Mapper: Django Permissions → Custom Permissions Format

این ماژول Django permissions را به فرمت custom تبدیل می‌کند
که Frontend می‌تواند استفاده کند.
"""

from typing import List, Dict, Optional


# نقش‌های تعریف شده
ROLES = {
    'admin': 'admin',
    'business_owner': 'business_owner',
    'set_designer': 'set_designer',
    'designer': 'designer',
    'workshop': 'workshop',
    'operator': 'operator',
    'customer': 'customer',
}

# ماتریس مجوزها برای هر نقش
ROLE_PERMISSIONS_MAP: Dict[str, List[str]] = {
    ROLES['admin']: [
        # User Management
        'users:read', 'users:write', 'users:delete',
        'roles:read', 'roles:write', 'roles:delete',
        'businesses:read', 'businesses:write', 'businesses:delete',
        
        # Catalog - Full Access
        'catalog:*',
        'designs:*',
        'categories:*',
        'families:*',
        'tags:*',
        
        # Orders
        'orders:read', 'orders:write', 'orders:delete',
        
        # Reports & Analytics
        'reports:read', 'analytics:read',
        'settings:read', 'settings:write',
    ],
    
    ROLES['business_owner']: [
        'catalog:read',
        'designs:read', 'designs:write', 'designs:delete',
        'categories:read', 'categories:write',
        'families:read', 'families:write',
        'tags:read', 'tags:write',
        'orders:read', 'orders:write',
        'customers:read', 'customers:write',
        'workshop:read', 'workshop:write',
    ],
    
    ROLES['designer']: [
        'catalog:read',
        'designs:read', 'designs:write',
        'categories:read',
        'families:read',
        'tags:read', 'tags:write',
        'orders:read',
    ],
    
    ROLES['workshop']: [
        'catalog:read',
        'designs:read',
        'categories:read',
        'families:read',
        'tags:read',
        'orders:read', 'orders:write',
        'customers:read',
    ],
    
    ROLES['operator']: [
        'catalog:read',
        'designs:read',
        'categories:read',
        'families:read',
        'tags:read',
        'orders:read',
    ],
    
    ROLES['customer']: [
        'catalog:read',
        'designs:read',
        'orders:read', 'orders:write',
    ],
}

# همچنین map برای نقش 'set_designer' که همان نقش قدیمی است
ROLE_PERMISSIONS_MAP['set_designer'] = ROLE_PERMISSIONS_MAP[ROLES['designer']]


def get_role_permissions(role_name: str) -> List[str]:
    """
    دریافت لیست مجوزهای یک نقش
    
    Args:
        role_name: نام نقش
        
    Returns:
        لیست مجوزها (permissions)
    """
    return ROLE_PERMISSIONS_MAP.get(role_name, [])


def has_permission(role_name: str, permission: str) -> bool:
    """
    بررسی وجود مجوز در نقش
    
    Args:
        role_name: نام نقش
        permission: مجوز مورد نظر (مثلاً 'designs:create')
        
    Returns:
        True اگر نقش مجوز دارد
    """
    permissions = get_role_permissions(role_name)
    
    # بررسی مجوز دقیق
    if permission in permissions:
        return True
    
    # بررسی wildcard: designs:create با designs:* match می‌کند
    if ':' in permission:
        resource = permission.split(':')[0]
        wildcard = f'{resource}:*'
        if wildcard in permissions:
            return True
    
    return False


def get_permission_details(permission: str) -> Dict[str, str]:
    """
    دریافت جزئیات یک مجوز
    
    Args:
        permission: مجوز مورد نظر
        
    Returns:
        دیکشنری با جزئیات
    """
    parts = permission.split(':')
    if len(parts) != 2:
        return {
            'resource': 'unknown',
            'action': 'unknown',
            'full': permission,
        }
    
    action_labels = {
        'read': 'مشاهده',
        'write': 'نوشتن',
        'create': 'ایجاد',
        'update': 'بروزرسانی',
        'delete': 'حذف',
        'approve': 'تأیید',
        'feature': 'ویژه‌سازی',
        'archive': 'بایگانی',
        '*': 'همه',
    }
    
    return {
        'resource': parts[0],
        'action': parts[1],
        'resource_label': {
            'designs': 'طرح‌ها',
            'catalog': 'کاتالوگ',
            'categories': 'دسته‌بندی‌ها',
            'families': 'خانواده‌ها',
            'tags': 'تگ‌ها',
            'users': 'کاربران',
            'orders': 'سفارشات',
        }.get(parts[0], parts[0]),
        'action_label': action_labels.get(parts[1], parts[1]),
        'full': permission,
    }


def get_all_permissions_by_category() -> Dict[str, List[str]]:
    """
    دریافت تمام مجوزها دسته‌بندی شده
    
    Returns:
        دیکشنری با دسته‌بندی مجوزها
    """
    categories = {
        'catalog': [],
        'designs': [],
        'categories': [],
        'families': [],
        'tags': [],
        'users': [],
        'orders': [],
        'others': [],
    }
    
    for role_perms in ROLE_PERMISSIONS_MAP.values():
        for perm in role_perms:
            if ':' not in perm:
                categories['others'].append(perm)
                continue
            
            resource = perm.split(':')[0]
            if resource in categories:
                if perm not in categories[resource]:
                    categories[resource].append(perm)
            else:
                categories['others'].append(perm)
    
    return categories


def validate_permission_format(permission: str) -> bool:
    """
    اعتبارسنجی فرمت مجوز
    
    Args:
        permission: مجوز مورد نظر
        
    Returns:
        True اگر فرمت درست باشد
    """
    if '*' in permission:
        return True  # Wildcard مجاز است
    
    parts = permission.split(':')
    if len(parts) != 2:
        return False
    
    valid_actions = {
        'read', 'write', 'create', 'update', 'delete',
        'approve', 'reject', 'feature', 'archive',
        'publish', 'unpublish', 'search', 'filter',
        'export', 'import', 'bulk_upload', 'bulk_delete',
    }
    
    return parts[1] in valid_actions


def get_role_permission_matrix() -> Dict[str, Dict[str, bool]]:
    """
    دریافت ماتریس کامل نقش-مجوز
    
    Returns:
        دیکشنری با ساختار {role: {permission: bool}}
    """
    all_permissions = set()
    for perms in ROLE_PERMISSIONS_MAP.values():
        all_permissions.update(perms)
    
    matrix = {}
    for role_name, permissions in ROLE_PERMISSIONS_MAP.items():
        matrix[role_name] = {
            perm: perm in permissions
            for perm in sorted(all_permissions)
        }
    
    return matrix


def merge_permissions(role_permissions: List[str], custom_permissions: Optional[List[str]] = None) -> List[str]:
    """
    ادغام مجوزهای نقش با مجوزهای سفارشی
    
    Args:
        role_permissions: مجوزهای نقش
        custom_permissions: مجوزهای سفارشی (Business-level)
        
    Returns:
        لیست نهایی مجوزها
    """
    if not custom_permissions:
        return role_permissions
    
    # If wildcard exists, no need for specific permissions
    has_wildcard = any(':*' in perm for perm in role_permissions + custom_permissions)
    if has_wildcard:
        return ['*']  # Superuser permission
    
    # Merge and remove duplicates
    merged = list(set(role_permissions + custom_permissions))
    return sorted(merged)

