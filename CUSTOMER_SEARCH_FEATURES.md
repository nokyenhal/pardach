# قابلیت جستجوی مشتری در سفارشات

## خلاصه
این قابلیت امکان جستجوی مشتریان موجود و اضافه کردن مشتری جدید را در قسمت سفارشات فراهم می‌کند.

## ویژگی‌های کلیدی

### 1. جعبه جستجوی مشتری
- **جستجوی زنده**: با تایپ کردن، نتایج به صورت زنده نمایش داده می‌شود
- **Debounce**: جستجو با تاخیر 300 میلی‌ثانیه برای بهینه‌سازی عملکرد
- **جستجوی هوشمند**: جستجو در نام، شماره تلفن، آدرس و شهر مشتری

### 2. دکمه اضافه کردن مشتری جدید
- **دکمه "+"**: برای اضافه کردن مشتری جدید در صورت عدم وجود در لیست
- **Modal زیبا**: فرم ثبت مشتری جدید با طراحی مدرن
- **اعتبارسنجی**: بررسی صحت اطلاعات وارد شده

### 3. نمایش پیشنهادات
- **لیست پیشنهادات**: نمایش حداکثر 10 نتیجه جستجو
- **اطلاعات کامل**: نام، شماره تلفن، آدرس و آمار مشتری
- **آمار مشتری**: تعداد سفارشات و مجموع خرید
- **انتخاب آسان**: کلیک برای انتخاب مشتری

### 4. نمایش مشتری انتخاب شده
- **کارت مشتری**: نمایش اطلاعات کامل مشتری انتخاب شده
- **آمار زنده**: تعداد سفارشات و مجموع خرید
- **دکمه پاک کردن**: امکان حذف انتخاب

## فایل‌های ایجاد/تغییر یافته

### فایل‌های جدید:
1. **`frontend/src/components/orders/CustomerSearchBox.js`**
   - کامپوننت اصلی جستجوی مشتری
   - مدیریت state و جستجو
   - نمایش پیشنهادات و انتخاب مشتری

2. **`frontend/src/components/orders/CustomerSearchBox.css`**
   - استایل‌های کامپوننت جستجو
   - انیمیشن‌ها و responsive design
   - پشتیبانی از dark mode

3. **`test-customer-search.html`**
   - فایل تست برای نمایش عملکرد
   - شبیه‌سازی کامل قابلیت‌ها

### فایل‌های تغییر یافته:
1. **`frontend/src/components/orders/CustomerForm.js`**
   - اضافه کردن CustomerSearchBox
   - حذف CustomerSearchModal قدیمی
   - بهبود UI و UX

2. **`frontend/src/components/orders/CustomerForm.css`**
   - اضافه کردن استایل‌های جدید
   - بهبود layout

## نحوه استفاده

### 1. در فرم سفارش:
```jsx
<CustomerSearchBox
  onCustomerSelect={handleSelectCustomer}
  selectedCustomer={selectedCustomer}
  placeholder="جستجو در مشتریان موجود..."
  showAddButton={true}
/>
```

### 2. جستجوی مشتری:
- در فیلد جستجو تایپ کنید
- نتایج به صورت زنده نمایش داده می‌شود
- روی مشتری مورد نظر کلیک کنید

### 3. اضافه کردن مشتری جدید:
- روی دکمه "+" کلیک کنید
- فرم ثبت مشتری جدید باز می‌شود
- اطلاعات را پر کنید و ذخیره کنید

## ویژگی‌های فنی

### 1. جستجو و فیلتر:
- جستجو در مشتریان محلی (SQLite)
- آماده برای اتصال به API مشتریان آنلاین
- حذف تکراری‌ها بر اساس شماره تلفن

### 2. اعتبارسنجی:
- بررسی صحت شماره تلفن
- فرمت کردن شماره تلفن
- اعتبارسنجی اطلاعات مشتری

### 3. UI/UX:
- طراحی ریسپانسیو
- انیمیشن‌های smooth
- پشتیبانی از dark mode
- دسترسی‌پذیری (accessibility)

### 4. عملکرد:
- Debounce برای جستجو
- Lazy loading برای نتایج
- Caching برای بهبود عملکرد

## اتصال به دیتابیس

### مشتریان محلی:
```javascript
const localResults = await customers.searchCustomers(query);
```

### مشتریان آنلاین (آینده):
```javascript
const onlineResults = await searchOnlineCustomers(query);
```

## نمونه کد

### جستجوی مشتری:
```javascript
const searchCustomers = useCallback(async (query) => {
  if (!query || query.length < 2) {
    setSuggestions([]);
    return;
  }

  setLoading(true);
  try {
    const localResults = await customers.searchCustomers(query);
    const onlineResults = await searchOnlineCustomers(query);
    
    const allResults = [...localResults, ...onlineResults];
    const uniqueResults = allResults.filter((customer, index, self) => 
      index === self.findIndex(c => c.phone === customer.phone)
    );

    setSuggestions(uniqueResults.slice(0, 10));
  } catch (error) {
    console.error('Error searching customers:', error);
  } finally {
    setLoading(false);
  }
}, [customers]);
```

### انتخاب مشتری:
```javascript
const handleCustomerSelect = useCallback((customer) => {
  setSearchTerm(customer.name);
  setShowSuggestions(false);
  onCustomerSelect(customer);
}, [onCustomerSelect]);
```

## تست و بررسی

### فایل تست:
- `test-customer-search.html` - شبیه‌سازی کامل قابلیت‌ها
- `test-add-tag-button.html` - تست دکمه اضافه کردن برچسب

### نحوه تست:
1. فایل HTML را در مرورگر باز کنید
2. در فیلد جستجو تایپ کنید
3. روی مشتریان پیشنهادی کلیک کنید
4. دکمه "+" را برای اضافه کردن مشتری جدید تست کنید

## نکات مهم

1. **شماره تلفن**: مهم‌ترین فیلد برای شناسایی مشتری
2. **جستجوی آنلاین**: آماده برای اتصال به API
3. **اعتبارسنجی**: بررسی صحت اطلاعات قبل از ذخیره
4. **UI/UX**: طراحی کاربرپسند و ریسپانسیو

## آینده‌نگری

- اتصال به سیستم CRM
- همگام‌سازی با مشتریان آنلاین
- یادگیری ماشین برای پیشنهادات بهتر
- تحلیل رفتار مشتریان
