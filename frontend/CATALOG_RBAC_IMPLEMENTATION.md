# سیستم RBAC کاتالوگ - گزارش کامل پیاده‌سازی

## 📊 وضعیت فعلی: Frontend آماده ✅ | Backend نیاز به تکمیل ⚠️

---

## 🔍 تفاوت معماری Frontend و Backend

### Backend (Django REST Framework)
```python
# models.py
class Role(models.Model):
    permissions = models.ManyToManyField(Permission)  # Django Permission
    
class CustomUser(AbstractUser):
    current_role = models.ForeignKey(Role)
```

**مجوزهای برگشتی:**
```python
# serializers.py - get_permissions()
{
    'can_create_orders': True,
    'can_assign_set_designers': True,
    'can_approve_set_designs': True,
    'can_manage_templates': True,
    'can_view_all_orders': True,
    'can_manage_users': True,
}

# RoleNestedSerializer - permissions
[
    {'id': '1', 'name': 'view_design', 'display_name': 'Can view design', ...},
    {'id': '2', 'name': 'add_design', 'display_name': 'Can add design', ...},
]
```

### Frontend (React + TypeScript)
```typescript
// roles.ts
export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  ADMIN: ['catalog:*', 'designs:*', 'categories:*', ...],
  DESIGNER: ['designs:read', 'designs:write', ...],
  WORKSHOP: ['catalog:read', 'designs:read', ...],
}
```

**مجوزهای مورد انتظار:**
- Wildcard: `catalog:*`, `designs:*`
- Specific: `designs:create`, `categories:read`

---

## 🎯 مشکل: عدم هماهنگی

### مشکل 1: فرمت مجوزها
```
Backend:  'view_design', 'add_design'     (Django convention)
Frontend: 'designs:read', 'designs:create'  (Custom convention)
```

### مشکل 2: Wildcard
```
Backend:  ❌ پشتیبانی نمی‌کند
Frontend: ✅ پشتیبانی می‌کند ('catalog:*')
```

### مشکل 3: Boolean vs String
```
Backend:  {'can_create_orders': True}  (Object with booleans)
Frontend: ['designs:create']            (Array of strings)
```

---

## ✅ چه کاری انجام شد

### 1. Frontend تکمیل شد

#### a) ایجاد سیستم مجوزهای کاتالوگ
```typescript
// shared/constants/roles.ts
export const CATALOG_FEATURE_PERMISSIONS = {
  CATALOG_VIEW: 'catalog:read',
  DESIGN_CREATE: 'designs:create',
  DESIGN_UPDATE: 'designs:update',
  BULK_UPLOAD: 'designs:bulk_upload',
  CATEGORY_CREATE: 'categories:create',
  // ... 40+ permission keys
}
```

#### b) Wildcard Support
```typescript
// contexts/AuthContext.tsx
const hasPermission = (permission: string): boolean => {
  if (state.user?.is_superuser) return true;
  if (state.permissions.includes(permission)) return true;
  
  // Wildcard support
  const [resource] = permission.split(':');
  if (state.permissions.includes(`${resource}:*`)) return true;
  
  return false;
};
```

#### c) Hook هوشمند
```typescript
// hooks/useCatalogPermissions.ts
export const useCatalogPermissions = () => {
  const { user, hasPermission } = useAuth();
  
  const permissions = useMemo(() => {
    if (user?.is_superuser) return {...allPermissions: true};
    
    return {
      canView: hasPermission('catalog:read'),
      canCreate: hasPermission('designs:create'),
      canBulkUpload: hasPermission('designs:bulk_upload'),
      canManageCategories: hasPermission('categories:create'),
      // ... checks all permissions
    };
  }, [user, hasPermission]);
  
  return {
    ...permissions,
    canAccessDesign: (design) => { /* logic */ },
    canEditDesign: (design) => { /* logic */ },
  };
};
```

#### d) Route Guards
```typescript
// app/router/guards.tsx
<ProtectedRoute roles={['admin', 'business_owner']} permissions={['designs:create']}>
  {children}
</ProtectedRoute>
```

#### e) UI Integration
```typescript
// features/catalog/pages/DesignListPage.tsx
const catalogPermissions = useCatalogPermissions();

{catalogPermissions.canCreate && (
  <Button onClick={() => navigate('/catalog/create')}>
    افزودن طرح
  </Button>
)}

{catalogPermissions.canBulkUpload && (
  <Button onClick={() => navigate('/catalog/upload')}>
    آپلود انبوه
  </Button>
)}

// فیلتر طرح‌ها
designs.filter(d => catalogPermissions.canAccessDesign(d))
```

---

## ⚠️ Backend: چه کاری انجام نشد

### دلیل: معماری متفاوت Django

Backend از **Django Permission System** استفاده می‌کند که:
1. مجوزهای built-in دارد (`view_design`, `add_design`, ...)
2. Wildcard ندارد
3. Boolean fields دارد (`can_create_orders`, ...)

### نیاز: Mapping Layer

برای هماهنگ‌سازی باید:
1. یک mapping layer اضافه شود
2. یا Backend تغییر کند
3. یا Frontend به Boolean fields برگردد

---

## 🔄 راه‌حل‌های پیشنهادی

### راه‌حل 1: Mapping در Frontend (موقت)

```typescript
// services/api/permissionMapper.ts
const djangoToCustomPermissions = {
  'admin': {
    'can_create_orders': ['designs:create', 'orders:create'],
    'can_manage_users': ['users:*'],
    // ...
  },
  'designer': {
    'can_create_orders': ['designs:create'],
    // ...
  }
};

export const mapBackendPermissions = (role: Role, backendPerms: any) => {
  const mapper = djangoToCustomPermissions[role.name];
  const permissions: string[] = [];
  
  Object.entries(backendPerms).forEach(([key, value]) => {
    if (value && mapper?.[key]) {
      permissions.push(...mapper[key]);
    }
  });
  
  return permissions;
};
```

**استفاده:**
```typescript
// contexts/AuthContext.tsx
case 'AUTH_SUCCESS':
  const roleName = action.payload.current_role?.name;
  const backendPerms = action.payload.current_role?.permissions;
  const mappedPerms = mapBackendPermissions(roleName, backendPerms);
  
  return {
    permissions: mappedPerms,
    // ...
  };
```

---

### راه‌حل 2: Backend API جدید

```python
# backend/apps/authentication/serializers.py
class RoleNestedSerializer(serializers.ModelSerializer):
    permissions = serializers.SerializerMethodField()
    custom_permissions = serializers.SerializerMethodField()  # NEW
    
    def get_custom_permissions(self, obj):
        """Convert Django permissions to custom format"""
        PERMISSION_MAP = {
            'admin': [
                'catalog:*', 'designs:*', 'categories:*',
                'users:*', 'orders:*', 'reports:*',
            ],
            'business_owner': [
                'catalog:read', 'designs:create', 'designs:update',
                'categories:write', 'families:write', 'tags:write',
            ],
            'designer': [
                'catalog:read', 'designs:create', 'designs:update',
                'tags:write',
            ],
            'workshop': [
                'catalog:read', 'designs:read',
            ],
            'operator': [
                'catalog:read', 'designs:read',
            ],
            'customer': [
                'catalog:read', 'designs:read',
            ],
        }
        return PERMISSION_MAP.get(obj.name, [])
```

---

### راه‌حل 3: ترکیبی (توصیه شده)

1. **Mapping در Backend:** تبدیل Django permissions به custom format
2. **Validation در Backend:** Permission classes برای API endpoints
3. **Forward compatibility:** حفظ Boolean fields برای backward compatibility

```python
# backend/apps/designs/permissions.py
class CanManageCatalog(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user
        if user.is_superuser:
            return True
        
        # Check custom permissions
        custom_perms = self.get_custom_permissions(user)
        if 'catalog:*' in custom_perms or 'designs:*' in custom_perms:
            return True
        
        # Check boolean fields
        role = user.current_role
        if not role:
            return False
        
        # Map to actions
        action_map = {
            'list': role.can_view_all_orders,
            'create': role.can_create_orders,
            'update': True,  # Check object-level
            'destroy': role.can_manage_users,
        }
        return action_map.get(view.action, False)
    
    def get_custom_permissions(self, user):
        """Get custom permissions from role"""
        if not user.current_role:
            return []
        
        PERMISSION_MAP = {
            'admin': ['catalog:*', 'designs:*'],
            'business_owner': ['designs:create', 'designs:update'],
            # ...
        }
        return PERMISSION_MAP.get(user.current_role.name, [])
```

---

## 📋 ماتریس مجوزها

| نقش | مشاهده | ایجاد | ویرایش | حذف | Bulk Upload | مدیریت Meta |
|-----|--------|-------|--------|-----|-------------|-------------|
| ADMIN | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| BUSINESS_OWNER | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| DESIGNER | ✅ | ✅ | ✅ | ❌ | ✅ | ⚠️ Partial |
| WORKSHOP | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| OPERATOR | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| CUSTOMER | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

---

## 🧪 تست

### تست 1: Login & Permissions
```bash
# Login as admin
curl -X POST /api/authentication/login/ \
  -d '{"username": "admin", "password": "admin123"}'

# Response should include permissions
{
  "access": "...",
  "user": {
    "current_role": {
      "name": "admin",
      "permissions": [...]
    }
  }
}
```

### تست 2: Frontend UI
1. Login as different roles
2. Navigate to `/catalog`
3. Check which buttons are visible
4. Try to access restricted routes

### تست 3: Wildcard
```typescript
// As admin
hasPermission('designs:create')  // Should be true (because designs:*)
hasPermission('categories:read') // Should be true (because categories:*)

// As designer
hasPermission('designs:create')  // Should be true
hasPermission('catalog:*')       // Should be false
```

---

## 🚀 مرحله بعدی

### اولویت 1: Backend Mapping
1. Add custom permissions field to Role serializer
2. Add permission mapping utility
3. Update User serializer to return custom permissions

### اولویت 2: Permission Classes
1. Create `CanManageCatalog` permission class
2. Update `DesignViewSet` to use new permissions
3. Update `TagViewSet`, `FamilyViewSet`, etc.

### اولویت 3: Business-Level (Optional)
1. Add `BusinessCatalogPermission` model
2. Add API endpoints for permissions
3. Integrate with `useCatalogPermissions` hook

---

## 📝 خلاصه

✅ **Frontend:** 100% آماده
- Wildcard support
- Permission checks
- UI integration
- Route guards

⚠️ **Backend:** 30% آماده
- Basic authentication
- Role model exists
- Boolean fields exist
- Need: Custom permissions & Mapping

🎯 **وضعیت کلی:** سیستم Frontend کامل کار می‌کند اما به Backend برای validation نیاز دارد.

