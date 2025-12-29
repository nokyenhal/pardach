# بررسی هماهنگی Frontend و Backend

## تاریخ بررسی: 2025-01-XX

### ✅ نقاط قوت

1. **API Base URL**: هماهنگ
   - Backend: `/api/`
   - Frontend: `http://localhost:8000/api`

2. **Authentication Token**: هماهنگ
   - Backend: JWT با `Bearer` token
   - Frontend: استفاده از `Authorization: Bearer {token}`

3. **Pagination Format**: هماهنگ
   - Backend: `{ results: [], count: number, next: string, previous: string }`
   - Frontend: انتظار همین format را دارد

4. **HTTP Methods**: هماهنگ
   - CRUD operations با POST, GET, PATCH, DELETE

### ⚠️ مشکلات شناسایی شده

#### 1. **Login Response Format - ✅ اصلاح شده**

**Backend Response** (apps/authentication/views.py:62-66) - **اصلاح شده**:
```python
{
    'access': '...',
    'refresh': '...',
    'user': { ... }
}
```

**Frontend Expectation** (src/services/api/auth.ts:4-42):
```typescript
{
  access: string;
  refresh: string;
  user: { ... }
}
```

✅ **هماهنگ شده** - Login response format اصلاح شد.

#### 2. **Workshop API Endpoints - اصلاح شده**

✅ **اصلاح شده در فایل قبلی**:
- `markAsPrinted`: `/mark-as-printed/` ✅
- `markAsDelivered`: `/mark-as-delivered/` ✅
- `startProduction`: `/start-production/` ✅
- `getActiveTasks`: `/work-orders/active-tasks/` ✅
- `getWorkOrderTasks`: `/work-orders/{id}/tasks/` ✅
- `markTaskCompleted`: `/mark-completed/` ✅
- `startTask`: `/start-task/` ✅
- `getPrintProcesses`: `/processes/` ✅

#### 3. **Missing Endpoints در Backend**

برخی endpoint هایی که frontend استفاده می‌کند اما در backend موجود نیستند:

1. **Auth API**:
   - `/auth/change-password/` - ❌ موجود نیست
   - `/auth/switch-role/{id}/` - ❌ موجود نیست
   - `/auth/user-roles/` - ❌ موجود نیست
   - `/auth/businesses/my_businesses/` - ❌ موجود نیست
   - `/auth/businesses/{id}/set_active/` - ❌ موجود نیست
   - `/auth/businesses/{id}/assign_role/` - ❌ موجود نیست
   - `/auth/business-memberships/` - ❌ موجود نیست

2. **Workshop API**:
   - `/workshop/workshops/` - ✅ موجود (ReadOnly)
   - `/workshop/workshops/{id}/staff/` - ❌ موجود نیست
   - `/workshop/staff/` - ❌ موجود نیست
   - `/workshop/businesses/` - ❌ موجود نیست
   - `/workshop/stats/` - ❌ موجود نیست
   - `/workshop/dashboard/{id}/` - ❌ موجود نیست
   - `/workshop/work-orders/bulk-update/` - ❌ موجود نیست
   - `/workshop/tasks/bulk-assign/` - ❌ موجود نیست
   - `/workshop/task-files/` - ❌ موجود نیست
   - `/workshop/task-reports/` - ❌ موجود نیست
   - `/workshop/print-processes/` یا `/workshop/processes/` - ⚠️ باید بررسی شود

3. **Orders API**:
   - `/orders/{id}/status/` - ⚠️ باید بررسی شود
   - `/orders/{id}/assign/` - ⚠️ باید بررسی شود
   - `/orders/stats/` - ❌ موجود نیست
   - `/orders/bulk-update-status/` - ❌ موجود نیست
   - `/orders/bulk-assign/` - ❌ موجود نیست
   - `/orders/{id}/assign_designer/` - ⚠️ باید بررسی شود
   - `/orders/{id}/customer_approval/` - ⚠️ باید بررسی شود
   - `/orders/{id}/upload_final_file/` - ⚠️ باید بررسی شود
   - `/orders/{id}/create_set_design/` - ⚠️ باید بررسی شود
   - `/orders/{id}/set_design_status/` - ⚠️ باید بررسی شود
   - `/orders/{id}/update_set_design_status/` - ⚠️ باید بررسی شود

#### 4. **Data Structure Mismatches**

1. **User Object**:
   - Backend: `current_role` as ID or related object
   - Frontend: `current_role` as object with `{ id, name, display_name, permissions }`
   - ⚠️ باید serializer را بررسی کرد

2. **WorkOrder Object**:
   - Backend: fields مختلف با nested objects
   - Frontend: انتظار `order`, `customer`, `assigned_to` به صورت nested
   - ✅ به نظر هماهنگ است

### 📋 توصیه‌های اصلاحی

1. **Login Response**: اصلاح backend برای return کردن مستقیم `access` و `refresh`
2. **Missing Endpoints**: پیاده‌سازی endpoint های missing در backend
3. **Error Handling**: استاندارد کردن error response format
4. **Type Safety**: هماهنگ کردن TypeScript interfaces با Django serializers

### 🔍 چک‌لیست هماهنگی

- [x] Base URL هماهنگ
- [x] Authentication method هماهنگ
- [x] Pagination format هماهنگ
- [x] Login response format - ✅ اصلاح شده
- [x] User serializer با nested role/business - ✅ اصلاح شده
- [ ] All endpoints موجود - برخی missing
- [ ] Error response format - نیاز به بررسی
- [x] HTTP methods هماهنگ
- [ ] Request/Response types هماهنگ - نیاز به بررسی دقیق‌تر

### 📝 تغییرات اعمال شده

1. ✅ **Login Response**: اصلاح شد - حالا `access` و `refresh` را مستقیماً برمی‌گرداند
2. ✅ **UserSerializer**: اصلاح شد - `current_role` و `business` به صورت nested objects با تمام اطلاعات برمی‌گردد
3. ✅ **Workshop API Endpoints**: اصلاح شد - تمام endpoint ها با backend هماهنگ هستند

