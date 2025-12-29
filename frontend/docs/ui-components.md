# 🎨 کامپوننت‌های UI

## 📋 بررسی کامل کامپوننت‌های رابط کاربری

### 🏗️ **ساختار کلی UI**

```html
<div class="container">
  <header class="header">...</header>
  <nav class="tabs">...</nav>
  <main class="tab-content">...</main>
</div>
```

---

## 🧩 **کامپوننت‌های اصلی**

### 1. **Header** - هدر اصلی
```html
<header class="header">
  <h1><i class="fas fa-shopping-cart"></i> سیستم مدیریت سفارشات</h1>
  <div class="d-flex align-items-center gap-3">
    <button class="btn btn-outline-secondary" id="load-sample-btn">
      <i class="fas fa-database"></i>
    </button>
    <button class="btn btn-outline-danger" id="reset-db-btn">
      <i class="fas fa-trash"></i>
    </button>
    <div class="badge bg-success fs-6 px-3 py-2">
      <i class="fas fa-wifi me-1" id="connection-icon"></i>
      <span id="connection-status">آنلاین</span>
    </div>
  </div>
</header>
```

**قابلیت‌ها:**
- ✅ عنوان اپلیکیشن
- ✅ دکمه بارگذاری داده‌های نمونه
- ✅ دکمه پاک کردن پایگاه داده
- ✅ نمایش وضعیت اتصال

### 2. **Navigation** - منوی تب‌ها
```html
<nav class="tabs" role="tablist" aria-label="منوی اصلی">
  <button class="tab-button active" data-tab="orders">
    <i class="fas fa-plus-circle"></i> ثبت سفارش
  </button>
  <button class="tab-button" data-tab="sizes">
    <i class="fas fa-ruler"></i> اندازه‌ها
  </button>
  <button class="tab-button" data-tab="sets">
    <i class="fas fa-layer-group"></i> ست
  </button>
  <button class="tab-button" data-tab="catalog">
    <i class="fas fa-book"></i> کاتالوگ
  </button>
  <button class="tab-button" data-tab="customers">
    <i class="fas fa-users"></i> مشتریان
  </button>
</nav>
```

**قابلیت‌ها:**
- ✅ 5 تب اصلی
- ✅ آیکون‌های Font Awesome
- ✅ حالت فعال/غیرفعال
- ✅ دسترسی‌پذیری (ARIA)

---

## 📝 **کامپوننت‌های فرم**

### 1. **OrderForm** - فرم سفارش
```html
<form id="order-form" class="form">
  <div class="accordion-container">
    <!-- Customer Information Accordion -->
    <div class="accordion-item active">
      <div class="accordion-header">
        <div class="accordion-title">
          <i class="fas fa-user"></i>
          <span>اطلاعات مشتری</span>
        </div>
        <div class="accordion-actions">
          <button type="button" class="btn btn-outline btn-sm" id="search-customer-btn">
            <i class="fas fa-search"></i> جستجو
          </button>
          <button type="button" class="btn btn-outline btn-sm" id="view-customer-history-btn">
            <i class="fas fa-history"></i> سوابق
          </button>
          <button type="button" class="btn btn-outline btn-sm" id="clear-customer-btn">
            <i class="fas fa-eraser"></i> پاک کردن
          </button>
        </div>
        <i class="fas fa-chevron-down accordion-icon"></i>
      </div>
      <div class="accordion-content">
        <!-- فرم مشتری -->
      </div>
    </div>
    
    <!-- Order Information Accordion -->
    <div class="accordion-item">
      <!-- محتوای اطلاعات سفارش -->
    </div>
    
    <!-- Order Items Accordion -->
    <div class="accordion-item">
      <!-- محتوای آیتم‌های سفارش -->
    </div>
  </div>
</form>
```

**قابلیت‌ها:**
- ✅ سیستم Accordion
- ✅ فرم اطلاعات مشتری
- ✅ فرم اطلاعات سفارش
- ✅ فرم آیتم‌های سفارش
- ✅ دکمه‌های عملیات

### 2. **CustomerForm** - فرم مشتری
```html
<div class="form-row">
  <div class="form-group">
    <label for="customer-name">
      <i class="fas fa-user"></i> نام مشتری *
    </label>
    <input type="text" class="form-control" id="customer-name" required>
  </div>
  <div class="form-group">
    <label for="customer-phone">
      <i class="fas fa-phone"></i> شماره تماس *
    </label>
    <input type="tel" class="form-control" id="customer-phone" required>
  </div>
  <div class="form-group">
    <label for="customer-city">
      <i class="fas fa-map-marker-alt"></i> شهر
    </label>
    <input type="text" class="form-control" id="customer-city">
  </div>
  <div class="form-group full-width">
    <label for="customer-address">
      <i class="fas fa-home"></i> آدرس کامل
    </label>
    <textarea class="form-control" id="customer-address" rows="3"></textarea>
  </div>
</div>
```

**قابلیت‌ها:**
- ✅ فیلدهای اجباری
- ✅ آیکون‌های Font Awesome
- ✅ اعتبارسنجی
- ✅ طراحی responsive

### 3. **SizeForm** - فرم اندازه‌ها
```html
<form id="sizes-form">
  <div class="form-section">
    <h3>اندازه‌های اصلی لباس</h3>
    <div class="form-row">
      <div class="form-group">
        <label for="dress-length">طول لباس (سانتی‌متر):</label>
        <input type="number" id="dress-length" name="dressLength" step="0.1" min="0">
      </div>
      <div class="form-group">
        <label for="dress-width">عرض لباس (سانتی‌متر):</label>
        <input type="number" id="dress-width" name="dressWidth" step="0.1" min="0">
      </div>
    </div>
  </div>
  
  <div class="form-section">
    <h3>اندازه‌های پندول</h3>
    <!-- فیلدهای پندول -->
  </div>
  
  <div class="form-section">
    <h3>اندازه‌های آستین و پانچک</h3>
    <!-- فیلدهای آستین -->
  </div>
  
  <div class="form-section">
    <h3>اندازه‌های یقه</h3>
    <!-- فیلدهای یقه -->
  </div>
  
  <div class="form-section">
    <h3>فاصله‌ها و موقعیت‌ها</h3>
    <!-- فیلدهای فاصله -->
  </div>
</form>
```

**قابلیت‌ها:**
- ✅ بخش‌بندی فرم
- ✅ فیلدهای عددی
- ✅ اعتبارسنجی
- ✅ طراحی منظم

---

## 📋 **کامپوننت‌های لیست**

### 1. **OrderList** - لیست سفارشات
```html
<div class="orders-list">
  <div class="list-header">
    <h3>سفارشات ثبت شده</h3>
    <div class="search-controls">
      <div class="search-box">
        <input type="text" id="search-orders" placeholder="جستجو در سفارشات...">
        <i class="fas fa-search"></i>
      </div>
      <select id="filter-status">
        <option value="">همه وضعیت‌ها</option>
        <option value="pending">در انتظار</option>
        <option value="in-progress">در حال انجام</option>
        <option value="completed">تکمیل شده</option>
      </select>
      <input type="date" id="filter-date-from" placeholder="از تاریخ">
      <input type="date" id="filter-date-to" placeholder="تا تاریخ">
    </div>
  </div>
  <div id="orders-container" class="orders-grid"></div>
</div>
```

**قابلیت‌ها:**
- ✅ جستجو
- ✅ فیلتر وضعیت
- ✅ فیلتر تاریخ
- ✅ نمایش شبکه‌ای

### 2. **CustomerList** - لیست مشتریان
```html
<div class="customers-stats" id="customers-stats">
  <div class="stat-card">
    <div class="stat-icon">
      <i class="fas fa-users"></i>
    </div>
    <div class="stat-content">
      <h3 id="total-customers">0</h3>
      <p>کل مشتریان</p>
    </div>
  </div>
  <div class="stat-card">
    <div class="stat-icon">
      <i class="fas fa-shopping-cart"></i>
    </div>
    <div class="stat-content">
      <h3 id="total-orders">0</h3>
      <p>کل سفارشات</p>
    </div>
  </div>
  <div class="stat-card">
    <div class="stat-icon">
      <i class="fas fa-map-marker-alt"></i>
    </div>
    <div class="stat-content">
      <h3 id="cities-count">0</h3>
      <p>شهرهای مختلف</p>
    </div>
  </div>
</div>

<div id="customers-container" class="customers-grid"></div>
```

**قابلیت‌ها:**
- ✅ آمار مشتریان
- ✅ نمایش کارتی
- ✅ جستجو و فیلتر
- ✅ نمای جدولی

### 3. **CatalogGrid** - شبکه کاتالوگ
```html
<div class="filter-section">
  <div class="filter-row">
    <div class="grid-density-controls">
      <label class="control-label">چینش:</label>
      <div class="density-buttons">
        <button class="density-btn" onclick="app.setCatalogGridDensity(2)">۲</button>
        <button class="density-btn" onclick="app.setCatalogGridDensity(3)">۳</button>
        <button class="density-btn active" onclick="app.setCatalogGridDensity(4)">۴</button>
        <button class="density-btn" onclick="app.setCatalogGridDensity(6)">۶</button>
        <button class="density-btn" onclick="app.setCatalogGridDensity(8)">۸</button>
      </div>
    </div>
    
    <div class="search-box">
      <input type="text" id="catalog-search" placeholder="جستجو در طرح‌ها...">
      <i class="fas fa-search"></i>
    </div>
    
    <div class="filter-dropdowns">
      <select id="filter-type" class="filter-select">
        <option value="">همه انواع</option>
        <option value="family">خانواده</option>
        <option value="گل">گل</option>
        <option value="کپ گل">کپ گل</option>
        <option value="بنک">بنک</option>
        <option value="ابزار">ابزار</option>
        <option value="تک">تک</option>
        <option value="درزی">درزی</option>
      </select>
      
      <select id="filter-status" class="filter-select">
        <option value="">همه وضعیت‌ها</option>
        <option value="new">جدید</option>
        <option value="labeled">برچسب‌گذاری شده</option>
        <option value="registered">ثبت شده</option>
        <option value="family-linked">متصل به خانواده</option>
      </select>
      
      <select id="filter-family" class="filter-select">
        <option value="">همه خانواده‌ها</option>
        <option value="no-family">بدون خانواده</option>
      </select>
      
      <select id="sort-options" class="filter-select">
        <option value="newest">جدیدترین</option>
        <option value="oldest">قدیمی‌ترین</option>
        <option value="code">کد (g001...b001...)</option>
        <option value="name">نام فایل</option>
      </select>
    </div>
    
    <div class="catalog-stats">
      <div class="stat-item">
        <span class="stat-value" id="catalog-total">0</span>
        <span class="stat-label">کل</span>
      </div>
      <div class="stat-item">
        <span class="stat-value" id="catalog-visible">0</span>
        <span class="stat-label">نمایش</span>
      </div>
      <div class="stat-item">
        <span class="stat-value" id="catalog-selected">0</span>
        <span class="stat-label">انتخاب</span>
      </div>
    </div>
  </div>
</div>

<div id="catalog-container" class="catalog-container">
  <div id="catalog-grid-view" class="catalog-grid-view">
    <!-- Grid view -->
  </div>
</div>
```

**قابلیت‌ها:**
- ✅ کنترل چگالی شبکه
- ✅ جستجو
- ✅ فیلترهای متعدد
- ✅ مرتب‌سازی
- ✅ آمار
- ✅ انتخاب چندگانه

---

## 🪟 **کامپوننت‌های مودال**

### 1. **CustomerModal** - مودال مشتری
```html
<dialog id="customer-modal" class="modal">
  <div class="modal-content">
    <div class="modal-header">
      <h3 id="modal-title">عنوان</h3>
      <button class="close-btn" id="close-modal" aria-label="بستن مودال">
        <i class="fas fa-times"></i>
      </button>
    </div>
    <div class="modal-body" id="modal-body">
      <!-- Dynamic content -->
    </div>
  </div>
</dialog>
```

**قابلیت‌ها:**
- ✅ مودال عمومی
- ✅ محتوای پویا
- ✅ دکمه بستن
- ✅ دسترسی‌پذیری

### 2. **DimensionsModal** - مودال اندازه‌گیری
```html
<dialog id="dimensions-modal" class="modal">
  <div class="modal-content">
    <div class="modal-header">
      <h3><i class="fas fa-ruler"></i> انتخاب اندازه</h3>
      <button class="close-btn" onclick="app.closeDimensionsModal()">&times;</button>
    </div>
    <div class="modal-body">
      <form id="dimensions-form">
        <div class="form-section">
          <h4>انتخاب اندازه از پیش تعریف شده</h4>
          <div class="form-group">
            <label for="preset-size">اندازه:</label>
            <select id="preset-size" name="presetSize">
              <option value="">انتخاب اندازه...</option>
            </select>
          </div>
        </div>
        
        <div class="form-section">
          <h4>تنظیم اندازه‌های اصلی</h4>
          <div class="form-row">
            <div class="form-group">
              <label for="fabric-length">طول لباس (سانتی‌متر):</label>
              <input type="number" id="fabric-length" name="fabricLength" step="0.1" min="0" required>
            </div>
            <div class="form-group">
              <label for="fabric-width">عرض لباس (سانتی‌متر):</label>
              <input type="number" id="fabric-width" name="fabricWidth" step="0.1" min="0" required>
            </div>
          </div>
        </div>
      </form>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" onclick="app.closeDimensionsModal()">لغو</button>
      <button type="button" class="btn btn-outline" onclick="app.openAdvancedSizes()">
        <i class="fas fa-cog"></i> اندازه پیشرفته
      </button>
      <button type="button" class="btn btn-primary" onclick="app.saveDimensions()">ذخیره اندازه‌ها</button>
    </div>
  </div>
</dialog>
```

**قابلیت‌ها:**
- ✅ انتخاب اندازه از پیش تعریف شده
- ✅ تنظیم اندازه‌های دستی
- ✅ دکمه‌های عملیات
- ✅ اعتبارسنجی

### 3. **UploadModal** - مودال آپلود
```html
<dialog id="upload-designs-modal" class="modal upload-modal">
  <div class="modal-content">
    <div class="modal-header">
      <h3><i class="fas fa-upload"></i> بارگذاری طرح‌ها</h3>
      <button class="close-btn" onclick="app.closeUploadModal()">&times;</button>
    </div>
    <div class="modal-body">
      <input type="file" id="file-input" multiple accept=".svg" style="display: none;">
      
      <div id="upload-progress" class="upload-progress" style="display: none;">
        <div class="progress-bar">
          <div class="progress-fill"></div>
        </div>
        <div class="progress-text">در حال پردازش...</div>
      </div>

      <div class="upload-modal-layout">
        <div id="batch-labeling-section" class="batch-labeling-sidebar">
          <div class="sidebar-header">
            <h4>تنظیمات طرح‌ها</h4>
          </div>
          
          <div class="labeling-form">
            <div class="form-group">
              <label>برچسب‌ها:</label>
              <div class="tag-selector-container">
                <div class="tag-input-group">
                  <input type="text" id="new-tag-input" placeholder="افزودن برچسب جدید...">
                  <button type="button" class="btn btn-outline btn-sm" id="add-tag-btn">
                    <i class="fas fa-plus"></i>
                  </button>
                </div>
                <div class="tag-selector" id="tag-selector">
                  <div class="tag-item" data-tag="دکوک یا سبزو">دکوک یا سبزو</div>
                  <div class="tag-item" data-tag="پلیوار">پلیوار</div>
                  <div class="tag-item" data-tag="بنارسی">بنارسی</div>
                  <div class="tag-item" data-tag="آدینک">آدینک</div>
                  <div class="tag-item" data-tag="مرچوک">مرچوک</div>
                  <div class="tag-item" data-tag="باغ بهار">باغ بهار</div>
                  <div class="tag-item" data-tag="کشوک">کشوک</div>
                </div>
              </div>
            </div>
            
            <div class="form-group">
              <label>نوع طرح: <span class="required">*</span></label>
              <select id="design-type" class="form-control" required>
                <option value="">انتخاب کنید</option>
                <option value="گل">گل</option>
                <option value="کپ گل">کپ گل</option>
                <option value="بنک">بنک</option>
                <option value="ابزار">ابزار</option>
                <option value="تک">تک</option>
                <option value="درزی">درزی</option>
              </select>
            </div>
            
            <div class="form-group">
              <label>وضعیت طرح:</label>
              <select id="design-status" class="form-control">
                <option value="new">جدید</option>
                <option value="recent">اخیرا طراحی شده</option>
                <option value="old">قدیمی</option>
                <option value="classic">کلاسیک</option>
              </select>
            </div>
            
            <div class="form-group" id="family-section">
              <label>خانواده:</label>
              <div class="family-options">
                <label class="radio-option">
                  <input type="radio" name="family-action" value="new" id="new-family">
                  <span>ایجاد خانواده جدید با این گل</span>
                </label>
                <label class="radio-option">
                  <input type="radio" name="family-action" value="existing" id="existing-family">
                  <span>انتخاب خانواده موجود</span>
                </label>
                <label class="radio-option">
                  <input type="radio" name="family-action" value="assign" id="assign-family">
                  <span>اختصاص به خانواده</span>
                </label>
                <label class="radio-option">
                  <input type="radio" name="family-action" value="none" id="no-family">
                  <span>بدون خانواده فعلاً</span>
                </label>
              </div>
              <select id="family-select" class="form-control" style="display: none;">
                <option value="">انتخاب خانواده...</option>
              </select>
            </div>
          </div>
        </div>
        
        <div class="main-content-area">
          <div id="file-preview-section" class="file-preview-section">
            <div class="preview-controls-header">
              <div class="preview-controls-left">
                <div class="selection-info">
                  <span id="selected-count">0 مورد انتخاب شده</span>
                </div>
                <div class="selection-buttons">
                  <button class="btn btn-outline btn-sm" id="select-all-btn">انتخاب همه</button>
                  <button class="btn btn-outline btn-sm" id="deselect-all-btn">لغو انتخاب</button>
                </div>
              </div>
              <div class="preview-controls-right">
                <div class="grid-layout-control">
                  <label for="grid-columns-select">چیدمان:</label>
                  <select id="grid-columns-select" class="form-control">
                    <option value="3" selected>سه‌ستونه</option>
                    <option value="2">دوستونه</option>
                    <option value="4">چهارستونه</option>
                  </select>
                </div>
              </div>
            </div>
            <div class="preview-container">
              <div id="file-preview-grid" class="file-preview-grid"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" onclick="app.closeUploadModal()">لغو</button>
      <button type="button" class="btn btn-primary" id="apply-labels-btn">
        <i class="fas fa-check"></i> اعمال به موارد انتخاب‌شده
      </button>
      <button type="button" class="btn btn-success" id="finish-upload-btn">
        <i class="fas fa-check-circle"></i> ثبت و تکمیل بارگذاری
      </button>
    </div>
  </div>
</dialog>
```

**قابلیت‌ها:**
- ✅ آپلود چندگانه فایل
- ✅ پیش‌نمایش فایل‌ها
- ✅ انتخاب چندگانه
- ✅ تنظیمات دسته‌ای
- ✅ مدیریت خانواده‌ها
- ✅ نوار پیشرفت

---

## 🎨 **کامپوننت‌های مشترک**

### 1. **Accordion** - آکاردئون
```html
<div class="accordion-item active">
  <div class="accordion-header" onclick="app.toggleAccordion('customer-accordion')">
    <div class="accordion-title">
      <i class="fas fa-user"></i>
      <span>اطلاعات مشتری</span>
    </div>
    <div class="accordion-actions">
      <!-- دکمه‌های عملیات -->
    </div>
    <i class="fas fa-chevron-down accordion-icon"></i>
  </div>
  <div class="accordion-content" id="customer-accordion">
    <!-- محتوای آکاردئون -->
  </div>
</div>
```

**قابلیت‌ها:**
- ✅ باز/بسته شدن
- ✅ آیکون تغییر جهت
- ✅ دکمه‌های عملیات
- ✅ انیمیشن

### 2. **SearchBox** - جعبه جستجو
```html
<div class="search-box">
  <input type="text" id="search-orders" placeholder="جستجو در سفارشات...">
  <i class="fas fa-search"></i>
</div>
```

**قابلیت‌ها:**
- ✅ جستجوی real-time
- ✅ آیکون جستجو
- ✅ placeholder

### 3. **FilterBar** - نوار فیلتر
```html
<div class="filter-dropdowns">
  <select id="filter-type" class="filter-select">
    <option value="">همه انواع</option>
    <option value="family">خانواده</option>
    <option value="گل">گل</option>
  </select>
  
  <select id="filter-status" class="filter-select">
    <option value="">همه وضعیت‌ها</option>
    <option value="new">جدید</option>
    <option value="labeled">برچسب‌گذاری شده</option>
  </select>
</div>
```

**قابلیت‌ها:**
- ✅ فیلترهای متعدد
- ✅ طراحی یکپارچه
- ✅ عملکرد real-time

### 4. **LoadingSpinner** - اسپینر بارگذاری
```html
<div id="upload-progress" class="upload-progress">
  <div class="progress-bar">
    <div class="progress-fill"></div>
  </div>
  <div class="progress-text">در حال پردازش...</div>
</div>
```

**قابلیت‌ها:**
- ✅ نوار پیشرفت
- ✅ متن وضعیت
- ✅ انیمیشن

---

## 📊 **آمار کامپوننت‌ها**

- **تعداد کامپوننت‌های اصلی:** 5
- **تعداد کامپوننت‌های فرم:** 8
- **تعداد کامپوننت‌های لیست:** 3
- **تعداد کامپوننت‌های مودال:** 6
- **تعداد کامپوننت‌های مشترک:** 4
- **تعداد کل کامپوننت‌ها:** 26

---

## 🎯 **نکات مهم برای React Migration**

### **اولویت‌بندی تبدیل:**
1. **اولویت بالا:** کامپوننت‌های مشترک (Accordion, SearchBox, FilterBar)
2. **اولویت متوسط:** کامپوننت‌های فرم (OrderForm, CustomerForm, SizeForm)
3. **اولویت پایین:** کامپوننت‌های پیچیده (UploadModal, CatalogGrid)

### **نکات فنی:**
1. **حفظ طراحی:** تمام CSS classes و styling حفظ شود
2. **دسترسی‌پذیری:** ARIA labels و keyboard navigation حفظ شود
3. **Performance:** از React.memo برای کامپوننت‌های سنگین استفاده شود
4. **State Management:** از Context API یا Zustand استفاده شود
5. **Event Handling:** تمام event handlers به React events تبدیل شود

### **ساختار پیشنهادی React:**
```javascript
// کامپوننت‌های مشترک
components/common/
├── Accordion.js
├── SearchBox.js
├── FilterBar.js
├── LoadingSpinner.js
└── Modal.js

// کامپوننت‌های فرم
components/forms/
├── OrderForm.js
├── CustomerForm.js
├── SizeForm.js
└── SetForm.js

// کامپوننت‌های لیست
components/lists/
├── OrderList.js
├── CustomerList.js
└── CatalogGrid.js

// کامپوننت‌های مودال
components/modals/
├── CustomerModal.js
├── DimensionsModal.js
├── UploadModal.js
├── EditModal.js
└── FamilySelectionModal.js
```
