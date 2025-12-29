# سیستم RBAC کاتالوگ - هماهنگ‌سازی Frontend و Backend

## ✅ **وضعیت: تکمیل و یکپارچه شده**

---

## 📊 **معماری یکپارچه**

### **ساختار جریان مجوزها**

```
Backend (Django)
  ↓
Role Model → permission_mapper.py → custom_permissions: ['catalog:*', 'designs:create', ...]
  ↓
Serializer → JSON Response
  ↓
Frontend (React)
  ↓
AuthContext → permissions: string[]
  ↓
useCatalogPermissions → checks
  ↓
UI Components
```

---

## 🔧 **اجزای سیستم**

### **1. Backend: Permission Mapper** ✅

**فایل:** `backend/apps/authentication/permission_mapper.py`

- **وظیفه:** تبدیل نقش‌ها به مجوزهای custom
- **ویژگی‌ها:**
  - پشتیبانی از wildcard (`catalog:*`)
  - ماتریس کامل نقش-مجوز
  - بررسی و اعتبارسنجی مجوزها
  - ادغام مجوزهای نقش + کسب‌وکار

**مثال استفاده:**
```python
from apps.authentication.permission_mapper import has_permission, get_role_permissions

# بررسی مجوز
has_permission('admin', 'designs:create')  # True (because designs:*)
has_permission('designer', 'designs:create')  # True
has_permission('workshop', 'designs:create')  # False

# دریافت همه مجوزها
permissions = get_role_permissions('admin')
# ['catalog:*', 'designs:*', 'categories:*', ...]
```

---

### **2. Backend: Serializers** ✅

**فایل:** `backend/apps/authentication/serializers.py`

**RoleNestedSerializer:**
```python
{
  "id": "1",
  "name": "admin",
  "display_name": "مدیر سیستم",
  "permissions": [...],  # Django permissions
  "custom_permissions": ["catalog:*", "designs:*", ...]  # Custom format
}
```

**UserSerializer:**
```python
{
  "id": "1",
  "username": "admin",
  "current_role": {...},
  "permissions": {
    "boolean": {
      "can_create_orders": true,
      "can_manage_users": true,
      ...
    },
    "custom": ["catalog:*", "designs:*", ...]  # Custom format
  }
}
```

---

### **3. Backend: Permission Classes** ✅

**فایل:** `backend/apps/designs/permissions.py`

**کلاس‌های مجوز:**
- `CanViewCatalog`: مشاهده کاتالوگ
- `CanCreateDesign`: ایجاد طرح
- `CanUpdateDesign`: ویرایش طرح
- `CanDeleteDesign`: حذف طرح
- `CanBulkUploadDesigns`: آپلود انبوه
- `CanManageCategories`: مدیریت دسته‌بندی‌ها
- `CanManageFamilies`: مدیریت خانواده‌ها
- `CanManageTags`: مدیریت تگ‌ها
- `CanManageCatalog`: مدیریت کامل کاتالوگ

**ویژگی‌ها:**
- بررسی custom permissions + wildcard
- Object-level permissions
- Backward compatibility با Boolean fields

**مثال استفاده:**
```python
# views.py
class DesignViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    
    def get_permissions(self):
        if self.action == 'create':
            return [CanCreateDesign()]
        elif self.action == 'update':
            return [CanUpdateDesign()]
        # ...
```

---

### **4. Frontend: Type Definitions** ✅

**فایل:** `frontend/src/services/api/auth.ts`

**به‌روزرسانی Interfaces:**
```typescript
interface Role {
  custom_permissions?: string[];  // NEW
}

interface User {
  permissions?: {
    boolean?: {...};
    custom?: string[];  // NEW
  };
}
```

---

### **5. Frontend: AuthContext** ✅

**فایل:** `frontend/src/contexts/AuthContext.tsx`

**به‌روزرسانی AUTH_SUCCESS:**
```typescript
case 'AUTH_SUCCESS':
  const permissions = 
    action.payload.current_role?.custom_permissions ||  // Priority 1
    action.payload.current_role?.permissions?.map(p => p.name) ||  // Priority 2
    action.payload.permissions?.custom || [];  // Priority 3
```

**Wildcard Support:**
```typescript
const hasPermission = (permission: string): boolean => {
  if (state.permissions.includes(permission)) return true;
  
  // Wildcard matching
  const [resource] = permission.split(':');
  if (state.permissions.includes(`${resource}:*`)) return true;
  
  return false;
};
```

---

## 🎯 **ماتریس مجوزها**

| نقش | مشاهده | ایجاد | ویرایش | حذف | Bulk Upload | مدیریت Meta |
|-----|--------|-------|--------|-----|-------------|-------------|
| ADMIN | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| BUSINESS_OWNER | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| DESIGNER | ✅ | ✅ | ✅ | ❌ | ✅ | ⚠️ Partial |
| WORKSHOP | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| OPERATOR | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| CUSTOMER | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

---

## 🔄 **جریان کامل**

### **1. Login Flow**

```
User Login
  ↓
Backend: UserSerializer
  ↓
custom_permissions = permission_mapper.get_role_permissions(role.name)
  ↓
JSON Response
{
  "user": {
    "current_role": {
      "custom_permissions": ["catalog:*", "designs:*", ...]
    }
  }
}
  ↓
Frontend: AuthContext
  ↓
permissions = user.current_role.custom_permissions
  ↓
State updated
```

---

### **2. API Request Flow**

```
Frontend: useCatalogPermissions()
  ↓
hasPermission('designs:create')
  ↓
Check wildcard: 'designs:*'
  ↓
Permission granted
  ↓
UI renders button
  ↓
User clicks button
  ↓
API call to backend
  ↓
Backend: CanCreateDesign permission class
  ↓
Check via permission_mapper
  ↓
Allow/Deny
```

---

## 📝 **دستورات راه‌اندازی**

### **Backend**

```bash
# راه‌اندازی مجوزها
python manage.py init_catalog_permissions

# Migration (اگر لازم باشد)
python manage.py makemigrations
python manage.py migrate

# Run server
python manage.py runserver
```

---

### **Frontend**

```bash
# نصب dependencies (اگر لازم باشد)
npm install

# Run development server
npm run dev
```

---

## 🧪 **تست**

### **1. تست Backend**

```python
# In Django shell
python manage.py shell

from apps.authentication.permission_mapper import has_permission, get_role_permissions

# Test permissions
get_role_permissions('admin')  # Should return ['catalog:*', 'designs:*', ...]
has_permission('admin', 'designs:create')  # Should return True
has_permission('workshop', 'designs:create')  # Should return False
```

### **2. تست API**

```bash
# Login
curl -X POST http://localhost:8000/api/authentication/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'

# Check response for custom_permissions field
{
  "user": {
    "current_role": {
      "custom_permissions": ["catalog:*", ...]
    }
  }
}
```

### **3. تست Frontend**

```typescript
// In browser console after login
const authContext = useAuth();
console.log(authContext.permissions);  // Should show ['catalog:*', ...]
console.log(authContext.hasPermission('designs:create'));  // Should be true for admin
```

---

## 🔐 **Security Checklist**

✅ **Backend**
- [x] Permission classes پیاده‌سازی شدند
- [x] Wildcard support اضافه شد
- [x] Object-level permissions فعال شد
- [x] Backward compatibility حفظ شد

✅ **Frontend**
- [x] Type safety کامل است
- [x] Wildcard matching پیاده‌سازی شد
- [x] Route guards فعال شد
- [x] UI checks کامل هستند

✅ **Integration**
- [x] Backend و Frontend هماهنگ شدند
- [x] API responses درست هستند
- [x] Error handling اضافه شد

---

## 📚 **مراجع**

### **فایل‌های Backend**
- `backend/apps/authentication/permission_mapper.py`: ماژول اصلی mapping
- `backend/apps/authentication/serializers.py`: Serialization
- `backend/apps/authentication/models.py`: Role model
- `backend/apps/designs/permissions.py`: Permission classes
- `backend/apps/designs/views.py`: ViewSets

### **فایل‌های Frontend**
- `frontend/src/shared/constants/roles.ts`: تعریف نقش‌ها و مجوزها
- `frontend/src/shared/types/catalog.types.ts`: Types
- `frontend/src/hooks/useCatalogPermissions.ts`: Permission hook
- `frontend/src/contexts/AuthContext.tsx`: Auth state management
- `frontend/src/app/router/guards.tsx`: Route protection
- `frontend/src/services/api/auth.ts`: API interfaces

---

## 🎉 **نتیجه‌گیری**

سیستم RBAC کاتالوگ اکنون **کامل و یکپارچه** است:
- ✅ Backend: Permission mapper + Permission classes
- ✅ Frontend: Wildcard support + Route guards + UI checks
- ✅ Integration: Types + Serializers + API responses
- ✅ Security: Backend + Frontend validation

**وضعیت:** تولید آماده (Production Ready) ✅

