# 🗄️ ساختار پایگاه داده

## 📊 بررسی کامل ساختار IndexedDB

### 🏗️ **اطلاعات کلی پایگاه داده**

```javascript
{
  dbName: 'OrderManagementDB',
  version: 7,
  stores: 7
}
```

---

## 📋 **جداول (Object Stores)**

### 1. **customers** - جدول مشتریان
```javascript
{
  keyPath: 'id',
  autoIncrement: true,
  indexes: [
    { name: 'name', unique: false },
    { name: 'phone', unique: true },
    { name: 'city', unique: false },
    { name: 'address', unique: false },
    { name: 'createdAt', unique: false }
  ]
}
```

**ساختار رکورد:**
```javascript
{
  id: 1,
  name: "نام مشتری",
  phone: "09123456789",
  city: "تهران",
  address: "آدرس کامل",
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z"
}
```

### 2. **orders** - جدول سفارشات
```javascript
{
  keyPath: 'id',
  autoIncrement: true,
  indexes: [
    { name: 'customerId', unique: false },
    { name: 'customerName', unique: false },
    { name: 'customerPhone', unique: false },
    { name: 'orderDate', unique: false },
    { name: 'deliveryDate', unique: false },
    { name: 'orderType', unique: false },
    { name: 'status', unique: false },
    { name: 'orderNumber', unique: true }
  ]
}
```

**ساختار رکورد:**
```javascript
{
  id: 1,
  customerId: 1,
  customerName: "نام مشتری",
  customerPhone: "09123456789",
  orderDate: "2024-01-01",
  deliveryDate: "2024-01-15",
  orderType: "ست",
  status: "pending", // pending, in-progress, completed
  orderNumber: "20240101001",
  notes: "توضیحات سفارش",
  items: [
    {
      itemType: "dress",
      size: "M",
      fabricType: "کتان",
      fabricColor: "مشکی",
      itemNotes: "توضیحات آیتم"
    }
  ],
  createdAt: "2024-01-01T00:00:00.000Z"
}
```

### 3. **orderItems** - جدول آیتم‌های سفارش
```javascript
{
  keyPath: 'id',
  autoIncrement: true,
  indexes: [
    { name: 'orderId', unique: false },
    { name: 'itemType', unique: false },
    { name: 'barcode', unique: true },
    { name: 'itemCode', unique: true }
  ]
}
```

**ساختار رکورد:**
```javascript
{
  id: 1,
  orderId: 1,
  itemType: "dress", // dress, suit, shirt, pants, set
  size: "M",
  fabricType: "کتان",
  fabricColor: "مشکی",
  itemNotes: "توضیحات آیتم",
  barcode: "unique-barcode",
  itemCode: "unique-item-code"
}
```

### 4. **sizes** - جدول اندازه‌ها
```javascript
{
  keyPath: 'id',
  autoIncrement: true,
  indexes: [
    { name: 'name', unique: true },
    { name: 'category', unique: false }
  ]
}
```

**ساختار رکورد:**
```javascript
{
  id: 1,
  name: "اندازه استاندارد",
  category: "dress",
  // اندازه‌های لباس
  dressLength: 120.5,
  dressWidth: 45.0,
  // اندازه‌های پندول
  pendulumLength: 80.0,
  pendulumWidth: 35.0,
  // اندازه‌های آستین و پانچک
  sleeveSize: 60.0,
  panelSize: 25.0,
  // اندازه‌های یقه
  collarWidth: 15.0,
  collarLength: 20.0,
  // فاصله‌ها و موقعیت‌ها
  skirtDistance: 10.0,
  pendulumCuffDistance: 5.0,
  fabricSideDistance: 2.0,
  fabricTopDistance: 3.0,
  // اطلاعات اضافی
  notes: "یادداشت‌های اندازه",
  createdAt: "2024-01-01T00:00:00.000Z"
}
```

### 5. **sets** - جدول ست‌ها
```javascript
{
  keyPath: 'id',
  autoIncrement: true,
  indexes: [
    { name: 'name', unique: true },
    { name: 'category', unique: false }
  ]
}
```

**ساختار رکورد:**
```javascript
{
  id: 1,
  name: "ست عروس",
  category: "wedding",
  description: "توضیحات ست",
  items: [
    {
      type: "dress",
      size: "M",
      fabricType: "کتان",
      fabricColor: "سفید"
    },
    {
      type: "suit",
      size: "L",
      fabricType: "کتان",
      fabricColor: "مشکی"
    }
  ],
  createdAt: "2024-01-01T00:00:00.000Z"
}
```

### 6. **files** - جدول فایل‌ها
```javascript
{
  keyPath: 'id',
  autoIncrement: true,
  indexes: [
    { name: 'hash', unique: true },
    { name: 'code_name', unique: true },
    { name: 'original_name', unique: false },
    { name: 'uploaded_at', unique: false }
  ]
}
```

**ساختار رکورد:**
```javascript
{
  id: 1,
  hash: "unique-file-hash",
  code_name: "g001", // کد تولید شده
  original_name: "design-1.svg",
  file_size: 1024,
  file_type: "image/svg+xml",
  file_data: "base64-encoded-data",
  uploaded_at: "2024-01-01T00:00:00.000Z"
}
```

### 7. **designs** - جدول طرح‌ها
```javascript
{
  keyPath: 'id',
  autoIncrement: true,
  indexes: [
    { name: 'file_id', unique: false },
    { name: 'code', unique: true },
    { name: 'type', unique: false },
    { name: 'status', unique: false },
    { name: 'family_id', unique: false },
    { name: 'created_at', unique: false }
  ]
}
```

**ساختار رکورد:**
```javascript
{
  id: 1,
  file_id: 1,
  code: "g001", // کد طرح
  type: "گل", // گل، کپ گل، بنک، ابزار، تک، درزی
  status: "new", // new, labeled, registered, family-linked
  tags: ["دکوک یا سبزو", "پلیوار"],
  family_id: null, // ID خانواده
  family_name: null,
  notes: "یادداشت‌های طرح",
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z"
}
```

### 8. **families** - جدول خانواده‌ها
```javascript
{
  keyPath: 'id',
  autoIncrement: true,
  indexes: [
    { name: 'name', unique: false },
    { name: 'representative_design_id', unique: false },
    { name: 'created_at', unique: false }
  ]
}
```

**ساختار رکورد:**
```javascript
{
  id: 1,
  name: "خانواده گل رز",
  representative_design_id: 1, // طرح نماینده
  member_count: 5, // تعداد اعضا
  description: "توضیحات خانواده",
  created_at: "2024-01-01T00:00:00.000Z"
}
```

### 9. **counters** - جدول شمارنده‌ها
```javascript
{
  keyPath: 'type',
  autoIncrement: false,
  indexes: [
    { name: 'type', unique: true }
  ]
}
```

**ساختار رکورد:**
```javascript
{
  type: "design_code", // نوع شمارنده
  value: 1, // مقدار فعلی
  prefix: "g", // پیشوند (g, b, k, a, t, d)
  last_updated: "2024-01-01T00:00:00.000Z"
}
```

---

## 🔗 **روابط بین جداول**

### **روابط اصلی:**
1. **customers** ←→ **orders** (One-to-Many)
2. **orders** ←→ **orderItems** (One-to-Many)
3. **files** ←→ **designs** (One-to-One)
4. **families** ←→ **designs** (One-to-Many)
5. **families** ←→ **designs** (representative_design_id)

### **نمودار روابط:**
```
customers (1) ←→ (N) orders (1) ←→ (N) orderItems
files (1) ←→ (1) designs (N) ←→ (1) families
counters (standalone)
sizes (standalone)
sets (standalone)
```

---

## 🚀 **متدهای CRUD**

### **متدهای عمومی:**
- `addData(storeName, data)`
- `getAllData(storeName)`
- `getData(storeName, id)`
- `updateData(storeName, data)`
- `deleteData(storeName, id)`

### **متدهای خاص مشتریان:**
- `addCustomer(customerData)`
- `getAllCustomers()`
- `getCustomer(customerId)`
- `updateCustomer(customerData)`
- `deleteCustomer(customerId)`
- `searchCustomers(query)`

### **متدهای خاص سفارشات:**
- `addOrder(orderData)`
- `getAllOrders()`
- `updateOrder(orderData)`
- `deleteOrder(orderId)`
- `generateOrderNumber()`
- `searchOrders(query)`

### **متدهای خاص اندازه‌ها:**
- `addSize(sizeData)`
- `getAllSizes()`
- `updateSize(sizeData)`
- `deleteSize(sizeId)`

### **متدهای خاص ست‌ها:**
- `addSet(setData)`
- `getAllSets()`
- `updateSet(setData)`
- `deleteSet(setId)`

### **متدهای خاص فایل‌ها:**
- `addFile(fileData)`
- `getAllFiles()`
- `getFile(fileId)`
- `updateFile(fileData)`
- `deleteFile(fileId)`

### **متدهای خاص طرح‌ها:**
- `addDesign(designData)`
- `getAllDesigns()`
- `getDesign(designId)`
- `updateDesign(designData)`
- `deleteDesign(designId)`

### **متدهای خاص خانواده‌ها:**
- `addFamily(familyData)`
- `getAllFamilies()`
- `getFamily(familyId)`
- `updateFamily(familyData)`
- `deleteFamily(familyId)`

### **متدهای کمکی:**
- `exportData()` - صادرات تمام داده‌ها
- `importData(data)` - واردات داده‌ها
- `resetDatabase()` - پاک کردن پایگاه داده

---

## 📊 **آمار پایگاه داده**

- **تعداد جداول:** 9
- **تعداد ایندکس‌ها:** 25
- **تعداد متدهای CRUD:** 45+
- **تعداد متدهای جستجو:** 5
- **تعداد متدهای کمکی:** 3

---

## 🔧 **نکات فنی**

### **Version Management:**
- نسخه فعلی: 7
- تغییرات نسخه: اضافه شدن جداول files، designs، families
- Migration: خودکار با onupgradeneeded

### **Performance:**
- استفاده از ایندکس‌ها برای جستجوی سریع
- Unique constraints برای جلوگیری از تکرار
- Auto-increment برای ID های منحصر به فرد

### **Data Integrity:**
- Foreign key relationships
- Unique constraints
- Required fields validation
- Data type validation

---

## 🎯 **نکات مهم برای React Migration**

1. **حفظ ساختار:** تمام جداول و ایندکس‌ها حفظ شوند
2. **متدهای CRUD:** تمام متدهای موجود حفظ شوند
3. **روابط:** روابط بین جداول حفظ شوند
4. **Performance:** ایندکس‌ها و بهینه‌سازی‌ها حفظ شوند
5. **Migration:** قابلیت migration حفظ شود
