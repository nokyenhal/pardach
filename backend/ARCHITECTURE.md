# معماری پروژه Pardach

## 🏗️ نمای کلی معماری

Pardach یک سیستم مدیریت سفارشات چاپ و ست‌بندی است که از معماری Microservices استفاده می‌کند و شامل دو بخش اصلی Backend (Django REST Framework) و Frontend (React) است.

## 📊 دیاگرام معماری کلی

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (React)       │◄──►│   (Django)      │◄──►│   (PostgreSQL)  │
│                 │    │                 │    │                 │
│ - Components    │    │ - API Views     │    │ - Tables        │
│ - Pages         │    │ - Models        │    │ - Indexes       │
│ - Services      │    │ - Serializers   │    │ - Relations     │
│ - Hooks         │    │ - Permissions   │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Static Files  │    │   Redis Cache   │    │   File Storage  │
│   (Nginx)       │    │   (Optional)    │    │   (Media)       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🔧 معماری Backend

### ساختار پوشه‌ها
```
backend/
├── apps/                          # اپلیکیشن‌های Django
│   ├── authentication/            # احراز هویت
│   │   ├── models.py             # مدل‌های کاربر
│   │   ├── views.py              # ViewSet های احراز هویت
│   │   ├── serializers.py        # Serializer های کاربر
│   │   └── urls.py               # URL patterns
│   ├── designs/                   # مدیریت طرح‌ها
│   │   ├── models.py             # مدل Design
│   │   ├── views.py              # ViewSet طرح‌ها
│   │   └── serializers.py        # Serializer طرح‌ها
│   ├── template_app/              # مدیریت قالب‌ها
│   │   ├── core/                 # مدل‌های اصلی
│   │   │   ├── models.py         # Template, Section
│   │   │   └── views.py          # ViewSet قالب‌ها
│   │   └── sizes/                # اندازه‌گیری‌ها
│   ├── orders/                    # مدیریت سفارشات
│   │   ├── models.py             # Order, OrderSection
│   │   ├── views.py              # ViewSet سفارشات
│   │   ├── serializers.py        # Serializer سفارشات
│   │   └── test_api.py           # تست‌های API
│   ├── workshop/                  # مدیریت کارگاه
│   │   ├── models.py             # Workshop, Task
│   │   └── views.py              # ViewSet کارگاه
│   ├── notifications/             # سیستم اعلان‌ها
│   └── communication/             # سیستم ارتباطات
├── pardach/                       # تنظیمات اصلی
│   ├── settings.py               # تنظیمات Django
│   ├── urls.py                   # URL routing اصلی
│   └── wsgi.py                   # WSGI configuration
├── requirements.txt              # وابستگی‌های Python
└── manage.py                     # اسکریپت مدیریت
```

### الگوهای طراحی استفاده شده

#### 1. Model-View-Serializer (MVS)
```python
# Model
class Order(models.Model):
    customer = models.ForeignKey(User, on_delete=models.CASCADE)
    template = models.ForeignKey(Template, on_delete=models.PROTECT)
    status = models.CharField(max_length=20, choices=OrderStatus.choices)
    # ...

# Serializer
class OrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = '__all__'

# ViewSet
class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]
```

#### 2. Repository Pattern
```python
class OrderRepository:
    @staticmethod
    def get_orders_by_customer(customer):
        return Order.objects.filter(customer=customer)
    
    @staticmethod
    def create_order(data):
        return Order.objects.create(**data)
```

#### 3. Service Layer
```python
class OrderService:
    def __init__(self, repository):
        self.repository = repository
    
    def process_order(self, order_data):
        # منطق کسب‌وکار
        order = self.repository.create_order(order_data)
        self.send_notification(order)
        return order
```

## 🎨 معماری Frontend

### ساختار پوشه‌ها
```
frontend/
├── src/
│   ├── components/               # کامپوننت‌های React
│   │   ├── orders/              # کامپوننت‌های سفارش
│   │   │   ├── OrderForm.js     # فرم سفارش
│   │   │   ├── OrderList.js     # لیست سفارش‌ها
│   │   │   └── OrderStatus.js   # وضعیت سفارش
│   │   ├── designs/             # کامپوننت‌های طرح
│   │   └── common/              # کامپوننت‌های مشترک
│   ├── pages/                   # صفحات اصلی
│   │   ├── Dashboard.js         # داشبورد
│   │   ├── OrdersPage.js        # صفحه سفارشات
│   │   └── DesignsPage.js       # صفحه طرح‌ها
│   ├── hooks/                   # Custom Hooks
│   │   ├── useOrders.js         # Hook سفارشات
│   │   └── useAuth.js           # Hook احراز هویت
│   ├── services/                # سرویس‌های API
│   │   ├── api.js               # تنظیمات Axios
│   │   ├── orderService.js      # سرویس سفارشات
│   │   └── authService.js       # سرویس احراز هویت
│   ├── contexts/                # Context Providers
│   │   ├── AuthContext.js       # Context احراز هویت
│   │   └── OrderContext.js      # Context سفارشات
│   ├── utils/                   # ابزارهای کمکی
│   │   ├── constants.js         # ثابت‌ها
│   │   └── helpers.js           # توابع کمکی
│   └── App.js                   # کامپوننت اصلی
├── public/                      # فایل‌های استاتیک
└── package.json                 # وابستگی‌های Node.js
```

### الگوهای طراحی Frontend

#### 1. Component-Based Architecture
```jsx
// کامپوننت اصلی
const OrderForm = ({ onSubmit, initialData }) => {
  const [formData, setFormData] = useState(initialData);
  
  return (
    <form onSubmit={handleSubmit}>
      <OrderFormFields data={formData} onChange={setFormData} />
      <OrderFormActions onSubmit={onSubmit} />
    </form>
  );
};

// کامپوننت‌های فرعی
const OrderFormFields = ({ data, onChange }) => { /* ... */ };
const OrderFormActions = ({ onSubmit }) => { /* ... */ };
```

#### 2. Custom Hooks
```javascript
// Hook سفارشات
const useOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await orderService.getOrders();
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };
  
  return { orders, loading, fetchOrders };
};
```

#### 3. Service Layer
```javascript
// سرویس سفارشات
class OrderService {
  static async getOrders() {
    const response = await api.get('/orders/');
    return response.data;
  }
  
  static async createOrder(data) {
    const response = await api.post('/orders/', data);
    return response.data;
  }
}
```

## 🗄️ مدل داده

### Entity Relationship Diagram

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│    User     │    │   Order     │    │  Template   │
│             │    │             │    │             │
│ - id        │◄──►│ - id        │◄──►│ - id        │
│ - username  │    │ - customer  │    │ - title     │
│ - email     │    │ - template  │    │ - slug      │
│ - role      │    │ - status    │    │ - price     │
└─────────────┘    │ - amount    │    └─────────────┘
                   └─────────────┘           │
                          │                  │
                          ▼                  ▼
                   ┌─────────────┐    ┌─────────────┐
                   │OrderSection │    │   Section   │
                   │             │    │             │
                   │ - id        │◄──►│ - id        │
                   │ - order     │    │ - template  │
                   │ - section   │    │ - name      │
                   │ - design    │    │ - order     │
                   └─────────────┘    └─────────────┘
                          │
                          ▼
                   ┌─────────────┐
                   │   Design    │
                   │             │
                   │ - id        │
                   │ - title     │
                   │ - type      │
                   │ - file      │
                   └─────────────┘
```

### مدل‌های اصلی

#### 1. User (کاربر)
```python
class User(AbstractUser):
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    phone = models.CharField(max_length=15, blank=True)
    avatar = models.ImageField(upload_to='avatars/', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
```

#### 2. Order (سفارش)
```python
class Order(models.Model):
    customer = models.ForeignKey(User, on_delete=models.CASCADE)
    template = models.ForeignKey(Template, on_delete=models.PROTECT)
    status = models.CharField(max_length=20, choices=OrderStatus.choices)
    order_type = models.CharField(max_length=20, choices=ORDER_TYPE_CHOICES)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
```

#### 3. Template (قالب)
```python
class Template(models.Model):
    slug = models.SlugField(unique=True)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    preview = models.ImageField(upload_to="templates/previews/")
    is_published = models.BooleanField(default=False)
    base_price = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
```

## 🔄 گردش کار (Workflow)

### 1. گردش سفارش
```
DRAFT → SUBMITTED → ASSIGNED → READY_TO_PRINT → PRINTED → DELIVERED
  │         │          │            │             │          │
  │         │          │            │             │          └─ تحویل شده
  │         │          │            │             └─ چاپ شده
  │         │          │            └─ آماده چاپ
  │         │          └─ تخصیص به ست‌بند
  │         └─ ثبت شده
  └─ پیش‌نویس
```

### 2. گردش ست‌بندی
```
UPLOADED → PROCESSING → READY → APPROVED → REJECTED
    │           │          │        │         │
    │           │          │        │         └─ رد شده
    │           │          │        └─ تأیید شده
    │           │          └─ آماده بررسی
    │           └─ در حال پردازش
    └─ آپلود شده
```

### 3. گردش کارگاه
```
TODO → DOING → DONE → FAILED
  │       │       │       │
  │       │       │       └─ ناموفق
  │       │       └─ تکمیل شده
  │       └─ در حال انجام
  └─ در انتظار
```

## 🔐 امنیت

### 1. احراز هویت
- **JWT Token**: برای API authentication
- **Session**: برای Admin Panel
- **OAuth2**: برای احراز هویت خارجی

### 2. مجوزها
- **Role-Based Access Control (RBAC)**
- **Permission-Based Restrictions**
- **API Rate Limiting**

### 3. امنیت داده
- **Password Hashing**: PBKDF2
- **CSRF Protection**: Django CSRF middleware
- **XSS Protection**: Content Security Policy
- **SQL Injection**: Django ORM protection

## 📊 عملکرد (Performance)

### 1. بهینه‌سازی Backend
- **Database Indexing**: برای query های پرتکرار
- **Query Optimization**: استفاده از select_related و prefetch_related
- **Caching**: Redis برای cache کردن داده‌ها
- **Pagination**: برای لیست‌های بزرگ

### 2. بهینه‌سازی Frontend
- **Code Splitting**: تقسیم کد به chunks کوچک
- **Lazy Loading**: بارگذاری تنبل کامپوننت‌ها
- **Memoization**: استفاده از useMemo و useCallback
- **Image Optimization**: فشرده‌سازی تصاویر

### 3. بهینه‌سازی دیتابیس
```sql
-- Index برای جستجوی سریع
CREATE INDEX idx_order_status ON orders_order(status);
CREATE INDEX idx_order_customer ON orders_order(customer_id);
CREATE INDEX idx_order_created ON orders_order(created_at);

-- Composite Index
CREATE INDEX idx_order_customer_status ON orders_order(customer_id, status);
```

## 🧪 تست‌ها

### 1. تست‌های Backend
- **Unit Tests**: تست مدل‌ها و توابع
- **Integration Tests**: تست API endpoints
- **Performance Tests**: تست عملکرد
- **Security Tests**: تست امنیت

### 2. تست‌های Frontend
- **Component Tests**: تست کامپوننت‌ها
- **Integration Tests**: تست تعامل کامپوننت‌ها
- **E2E Tests**: تست end-to-end
- **Accessibility Tests**: تست دسترسی‌پذیری

## 📈 مانیتورینگ

### 1. لاگ‌ها
- **Application Logs**: Django logging
- **Access Logs**: nginx access logs
- **Error Logs**: nginx error logs
- **Database Logs**: PostgreSQL logs

### 2. متریک‌ها
- **Performance Metrics**: Response time, throughput
- **Business Metrics**: Order count, revenue
- **System Metrics**: CPU, memory, disk usage
- **User Metrics**: Active users, session duration

## 🚀 مقیاس‌پذیری

### 1. مقیاس‌پذیری افقی
- **Load Balancer**: nginx load balancing
- **Multiple App Servers**: Gunicorn workers
- **Database Replication**: Master-slave setup
- **CDN**: برای فایل‌های استاتیک

### 2. مقیاس‌پذیری عمودی
- **Resource Scaling**: افزایش CPU/RAM
- **Database Optimization**: Query optimization
- **Caching Strategy**: Multi-level caching
- **Async Processing**: Celery for background tasks

## 📚 مستندات

### 1. مستندات فنی
- **API Documentation**: Swagger/OpenAPI
- **Code Documentation**: Docstrings
- **Architecture Documentation**: این فایل
- **Deployment Guide**: راهنمای نصب

### 2. مستندات کاربری
- **User Manual**: راهنمای کاربر
- **Admin Guide**: راهنمای ادمین
- **FAQ**: سوالات متداول
- **Video Tutorials**: آموزش‌های ویدیویی

---

**نسخه**: 1.0.0  
**آخرین بروزرسانی**: 2024  
**وضعیت**: در حال توسعه
