# 🚀 برنامه مهاجرت کامل

## 📋 نقشه راه تبدیل پروژه HTML/JS به React

### 🎯 **اهداف مهاجرت**

1. **حفظ تمام قابلیت‌ها:** هیچ قابلیتی از دست نرود
2. **بهبود ساختار:** کد منظم‌تر و قابل نگهداری‌تر
3. **بهینه‌سازی عملکرد:** سرعت و تجربه کاربری بهتر
4. **قابلیت توسعه:** آماده برای افزودن قابلیت‌های جدید
5. **حفظ طراحی:** UI/UX فعلی حفظ شود

---

## 📅 **جدول زمانی کلی**

| مرحله | مدت زمان | اولویت | وضعیت |
|--------|----------|---------|--------|
| **مرحله ۱: آماده‌سازی** | ۱ هفته | بالا | ✅ تکمیل |
| **مرحله ۲: Hooks و Context** | ۱ هفته | بالا | 🔄 در حال انجام |
| **مرحله ۳: کامپوننت‌های مشترک** | ۱ هفته | بالا | ⏳ منتظر |
| **مرحله ۴: کامپوننت‌های فرم** | ۲ هفته | بالا | ⏳ منتظر |
| **مرحله ۵: کامپوننت‌های لیست** | ۲ هفته | متوسط | ⏳ منتظر |
| **مرحله ۶: کامپوننت‌های مودال** | ۲ هفته | متوسط | ⏳ منتظر |
| **مرحله ۷: منطق پیچیده** | ۳ هفته | متوسط | ⏳ منتظر |
| **مرحله ۸: بهینه‌سازی** | ۱ هفته | پایین | ⏳ منتظر |
| **مرحله ۹: تست و مقایسه** | ۱ هفته | پایین | ⏳ منتظر |

**کل زمان:** ۱۴ هفته (۳.۵ ماه)

---

## 🏗️ **مرحله ۲: ایجاد Hooks و Context**

### ۲.۱ **Custom Hooks**

#### **useDatabase.js**
```javascript
import { useState, useEffect, useCallback } from 'react';
import databaseService from '../services/DatabaseService';

const useDatabase = () => {
  const [db, setDb] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const initDatabase = useCallback(async () => {
    try {
      setLoading(true);
      const database = await databaseService.init();
      setDb(database);
      setError(null);
    } catch (err) {
      setError(err);
      console.error('خطا در راه‌اندازی پایگاه داده:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initDatabase();
  }, [initDatabase]);

  return {
    db,
    loading,
    error,
    initDatabase
  };
};

export default useDatabase;
```

#### **useOrders.js**
```javascript
import { useState, useEffect, useCallback } from 'react';
import databaseService from '../services/DatabaseService';

const useOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const ordersData = await databaseService.getAllOrders();
      setOrders(ordersData);
      setError(null);
    } catch (err) {
      setError(err);
      console.error('خطا در بارگذاری سفارشات:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const addOrder = useCallback(async (orderData) => {
    try {
      setLoading(true);
      const newOrder = await databaseService.addOrder(orderData);
      setOrders(prev => [...prev, newOrder]);
      setError(null);
      return newOrder;
    } catch (err) {
      setError(err);
      console.error('خطا در افزودن سفارش:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateOrder = useCallback(async (orderData) => {
    try {
      setLoading(true);
      const updatedOrder = await databaseService.updateOrder(orderData);
      setOrders(prev => prev.map(order => 
        order.id === updatedOrder.id ? updatedOrder : order
      ));
      setError(null);
      return updatedOrder;
    } catch (err) {
      setError(err);
      console.error('خطا در به‌روزرسانی سفارش:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteOrder = useCallback(async (orderId) => {
    try {
      setLoading(true);
      await databaseService.deleteOrder(orderId);
      setOrders(prev => prev.filter(order => order.id !== orderId));
      setError(null);
    } catch (err) {
      setError(err);
      console.error('خطا در حذف سفارش:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const searchOrders = useCallback(async (query) => {
    try {
      setLoading(true);
      const results = await databaseService.searchOrders(query);
      setError(null);
      return results;
    } catch (err) {
      setError(err);
      console.error('خطا در جستجوی سفارشات:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  return {
    orders,
    loading,
    error,
    loadOrders,
    addOrder,
    updateOrder,
    deleteOrder,
    searchOrders
  };
};

export default useOrders;
```

#### **useCustomers.js**
```javascript
import { useState, useEffect, useCallback } from 'react';
import databaseService from '../services/DatabaseService';

const useCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const customersData = await databaseService.getAllCustomers();
      setCustomers(customersData);
      setError(null);
    } catch (err) {
      setError(err);
      console.error('خطا در بارگذاری مشتریان:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const addCustomer = useCallback(async (customerData) => {
    try {
      setLoading(true);
      const newCustomer = await databaseService.addCustomer(customerData);
      setCustomers(prev => [...prev, newCustomer]);
      setError(null);
      return newCustomer;
    } catch (err) {
      setError(err);
      console.error('خطا در افزودن مشتری:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateCustomer = useCallback(async (customerData) => {
    try {
      setLoading(true);
      const updatedCustomer = await databaseService.updateCustomer(customerData);
      setCustomers(prev => prev.map(customer => 
        customer.id === updatedCustomer.id ? updatedCustomer : customer
      ));
      setError(null);
      return updatedCustomer;
    } catch (err) {
      setError(err);
      console.error('خطا در به‌روزرسانی مشتری:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteCustomer = useCallback(async (customerId) => {
    try {
      setLoading(true);
      await databaseService.deleteCustomer(customerId);
      setCustomers(prev => prev.filter(customer => customer.id !== customerId));
      setError(null);
    } catch (err) {
      setError(err);
      console.error('خطا در حذف مشتری:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const searchCustomers = useCallback(async (query) => {
    try {
      setLoading(true);
      const results = await databaseService.searchCustomers(query);
      setError(null);
      return results;
    } catch (err) {
      setError(err);
      console.error('خطا در جستجوی مشتریان:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  return {
    customers,
    loading,
    error,
    loadCustomers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    searchCustomers
  };
};

export default useCustomers;
```

#### **useCatalog.js**
```javascript
import { useState, useEffect, useCallback, useMemo } from 'react';
import databaseService from '../services/DatabaseService';

const useCatalog = () => {
  const [designs, setDesigns] = useState([]);
  const [files, setFiles] = useState([]);
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDesigns, setSelectedDesigns] = useState([]);
  const [filters, setFilters] = useState({
    type: '',
    status: '',
    family: '',
    search: ''
  });
  const [sortBy, setSortBy] = useState('newest');
  const [gridDensity, setGridDensity] = useState(4);

  const loadDesigns = useCallback(async () => {
    try {
      setLoading(true);
      const [designsData, filesData, familiesData] = await Promise.all([
        databaseService.getAllDesigns(),
        databaseService.getAllFiles(),
        databaseService.getAllFamilies()
      ]);
      
      setDesigns(designsData);
      setFiles(filesData);
      setFamilies(familiesData);
      setError(null);
    } catch (err) {
      setError(err);
      console.error('خطا در بارگذاری کاتالوگ:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const addDesign = useCallback(async (designData) => {
    try {
      setLoading(true);
      const newDesign = await databaseService.addDesign(designData);
      setDesigns(prev => [...prev, newDesign]);
      setError(null);
      return newDesign;
    } catch (err) {
      setError(err);
      console.error('خطا در افزودن طرح:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateDesign = useCallback(async (designData) => {
    try {
      setLoading(true);
      const updatedDesign = await databaseService.updateDesign(designData);
      setDesigns(prev => prev.map(design => 
        design.id === updatedDesign.id ? updatedDesign : design
      ));
      setError(null);
      return updatedDesign;
    } catch (err) {
      setError(err);
      console.error('خطا در به‌روزرسانی طرح:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteDesign = useCallback(async (designId) => {
    try {
      setLoading(true);
      await databaseService.deleteDesign(designId);
      setDesigns(prev => prev.filter(design => design.id !== designId));
      setSelectedDesigns(prev => prev.filter(id => id !== designId));
      setError(null);
    } catch (err) {
      setError(err);
      console.error('خطا در حذف طرح:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const addFamily = useCallback(async (familyData) => {
    try {
      setLoading(true);
      const newFamily = await databaseService.addFamily(familyData);
      setFamilies(prev => [...prev, newFamily]);
      setError(null);
      return newFamily;
    } catch (err) {
      setError(err);
      console.error('خطا در افزودن خانواده:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredDesigns = useMemo(() => {
    let filtered = designs;

    if (filters.type) {
      filtered = filtered.filter(design => design.type === filters.type);
    }

    if (filters.status) {
      filtered = filtered.filter(design => design.status === filters.status);
    }

    if (filters.family) {
      if (filters.family === 'no-family') {
        filtered = filtered.filter(design => !design.family_id);
      } else {
        filtered = filtered.filter(design => design.family_id === filters.family);
      }
    }

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(design => 
        design.code.toLowerCase().includes(searchTerm) ||
        design.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      );
    }

    // Sort
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        break;
      case 'code':
        filtered.sort((a, b) => a.code.localeCompare(b.code));
        break;
      case 'name':
        filtered.sort((a, b) => a.code.localeCompare(b.code));
        break;
      default:
        break;
    }

    return filtered;
  }, [designs, filters, sortBy]);

  const selectDesign = useCallback((designId) => {
    setSelectedDesigns(prev => 
      prev.includes(designId) 
        ? prev.filter(id => id !== designId)
        : [...prev, designId]
    );
  }, []);

  const selectAllDesigns = useCallback(() => {
    setSelectedDesigns(filteredDesigns.map(design => design.id));
  }, [filteredDesigns]);

  const deselectAllDesigns = useCallback(() => {
    setSelectedDesigns([]);
  }, []);

  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  useEffect(() => {
    loadDesigns();
  }, [loadDesigns]);

  return {
    designs: filteredDesigns,
    files,
    families,
    loading,
    error,
    selectedDesigns,
    filters,
    sortBy,
    gridDensity,
    loadDesigns,
    addDesign,
    updateDesign,
    deleteDesign,
    addFamily,
    selectDesign,
    selectAllDesigns,
    deselectAllDesigns,
    updateFilters,
    setSortBy,
    setGridDensity
  };
};

export default useCatalog;
```

#### **useFileUpload.js**
```javascript
import { useState, useCallback } from 'react';
import databaseService from '../services/DatabaseService';

const useFileUpload = () => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [error, setError] = useState(null);

  const uploadFiles = useCallback(async (files, options = {}) => {
    try {
      setUploading(true);
      setProgress(0);
      setError(null);
      setUploadedFiles([]);

      const results = [];
      const totalFiles = files.length;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Generate unique code
        const code = await generateDesignCode(options.type || 'گل');
        
        // Create file data
        const fileData = {
          original_name: file.name,
          file_size: file.size,
          file_type: file.type,
          file_data: await fileToBase64(file),
          code_name: code,
          hash: await generateFileHash(file),
          uploaded_at: new Date().toISOString()
        };

        // Save file
        const savedFile = await databaseService.addFile(fileData);
        
        // Create design data
        const designData = {
          file_id: savedFile.id,
          code: code,
          type: options.type || 'گل',
          status: options.status || 'new',
          tags: options.tags || [],
          family_id: options.family_id || null,
          family_name: options.family_name || null,
          notes: options.notes || '',
          created_at: new Date().toISOString()
        };

        // Save design
        const savedDesign = await databaseService.addDesign(designData);
        
        results.push({
          file: savedFile,
          design: savedDesign
        });

        setUploadedFiles(prev => [...prev, {
          file: savedFile,
          design: savedDesign
        }]);

        setProgress(((i + 1) / totalFiles) * 100);
      }

      return results;
    } catch (err) {
      setError(err);
      console.error('خطا در آپلود فایل‌ها:', err);
      throw err;
    } finally {
      setUploading(false);
    }
  }, []);

  const generateDesignCode = async (type) => {
    const typePrefixes = {
      'گل': 'g',
      'کپ گل': 'k',
      'بنک': 'b',
      'ابزار': 'a',
      'تک': 't',
      'درزی': 'd'
    };
    
    const prefix = typePrefixes[type] || 'g';
    const designs = await databaseService.getAllDesigns();
    const typeDesigns = designs.filter(d => d.type === type);
    const nextNumber = typeDesigns.length + 1;
    
    return `${prefix}${String(nextNumber).padStart(3, '0')}`;
  };

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  const generateFileHash = async (file) => {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  return {
    uploading,
    progress,
    uploadedFiles,
    error,
    uploadFiles
  };
};

export default useFileUpload;
```

### ۲.۲ **Context Providers**

#### **AppContext.js**
```javascript
import React, { createContext, useContext, useReducer } from 'react';

const AppContext = createContext();

const initialState = {
  activeTab: 'orders',
  theme: 'light',
  language: 'fa',
  notifications: [],
  settings: {
    gridDensity: 4,
    autoSave: true,
    showNotifications: true
  }
};

const appReducer = (state, action) => {
  switch (action.type) {
    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.payload };
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'SET_LANGUAGE':
      return { ...state, language: action.payload };
    case 'ADD_NOTIFICATION':
      return { 
        ...state, 
        notifications: [...state.notifications, action.payload] 
      };
    case 'REMOVE_NOTIFICATION':
      return { 
        ...state, 
        notifications: state.notifications.filter(n => n.id !== action.payload) 
      };
    case 'UPDATE_SETTINGS':
      return { 
        ...state, 
        settings: { ...state.settings, ...action.payload } 
      };
    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const setActiveTab = (tab) => {
    dispatch({ type: 'SET_ACTIVE_TAB', payload: tab });
  };

  const setTheme = (theme) => {
    dispatch({ type: 'SET_THEME', payload: theme });
  };

  const setLanguage = (language) => {
    dispatch({ type: 'SET_LANGUAGE', payload: language });
  };

  const addNotification = (notification) => {
    const id = Date.now();
    dispatch({ 
      type: 'ADD_NOTIFICATION', 
      payload: { ...notification, id } 
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      dispatch({ type: 'REMOVE_NOTIFICATION', payload: id });
    }, 5000);
  };

  const removeNotification = (id) => {
    dispatch({ type: 'REMOVE_NOTIFICATION', payload: id });
  };

  const updateSettings = (settings) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: settings });
  };

  const value = {
    ...state,
    setActiveTab,
    setTheme,
    setLanguage,
    addNotification,
    removeNotification,
    updateSettings
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
```

#### **NotificationContext.js**
```javascript
import React, { createContext, useContext, useState, useCallback } from 'react';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((notification) => {
    const id = Date.now();
    const newNotification = {
      id,
      type: 'info', // success, error, warning, info
      title: '',
      message: '',
      duration: 5000,
      ...notification
    };

    setNotifications(prev => [...prev, newNotification]);

    // Auto remove
    setTimeout(() => {
      removeNotification(id);
    }, newNotification.duration);

    return id;
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const showSuccess = useCallback((message, title = 'موفقیت') => {
    return addNotification({
      type: 'success',
      title,
      message
    });
  }, [addNotification]);

  const showError = useCallback((message, title = 'خطا') => {
    return addNotification({
      type: 'error',
      title,
      message,
      duration: 8000
    });
  }, [addNotification]);

  const showWarning = useCallback((message, title = 'هشدار') => {
    return addNotification({
      type: 'warning',
      title,
      message
    });
  }, [addNotification]);

  const showInfo = useCallback((message, title = 'اطلاعات') => {
    return addNotification({
      type: 'info',
      title,
      message
    });
  }, [addNotification]);

  const value = {
    notifications,
    addNotification,
    removeNotification,
    clearAllNotifications,
    showSuccess,
    showError,
    showWarning,
    showInfo
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
```

---

## 🧩 **مرحله ۳: کامپوننت‌های مشترک**

### ۳.۱ **Accordion.js**
```javascript
import React, { useState } from 'react';
import './Accordion.css';

const Accordion = ({ 
  title, 
  icon, 
  children, 
  defaultOpen = false,
  actions,
  className = '' 
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const toggleAccordion = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className={`accordion-item ${isOpen ? 'active' : ''} ${className}`}>
      <div className="accordion-header" onClick={toggleAccordion}>
        <div className="accordion-title">
          {icon && <i className={icon}></i>}
          <span>{title}</span>
        </div>
        {actions && (
          <div className="accordion-actions" onClick={(e) => e.stopPropagation()}>
            {actions}
          </div>
        )}
        <i className={`fas fa-chevron-${isOpen ? 'up' : 'down'} accordion-icon`}></i>
      </div>
      {isOpen && (
        <div className="accordion-content">
          {children}
        </div>
      )}
    </div>
  );
};

export default Accordion;
```

### ۳.۲ **SearchBox.js**
```javascript
import React, { useState, useCallback } from 'react';
import './SearchBox.css';

const SearchBox = ({ 
  placeholder = 'جستجو...', 
  onSearch, 
  delay = 300,
  className = '' 
}) => {
  const [query, setQuery] = useState('');

  const handleSearch = useCallback((value) => {
    if (onSearch) {
      onSearch(value);
    }
  }, [onSearch]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    
    // Debounce search
    if (delay > 0) {
      clearTimeout(handleSearch.timeoutId);
      handleSearch.timeoutId = setTimeout(() => {
        handleSearch(value);
      }, delay);
    } else {
      handleSearch(value);
    }
  };

  return (
    <div className={`search-box ${className}`}>
      <input
        type="text"
        value={query}
        onChange={handleInputChange}
        placeholder={placeholder}
        className="search-input"
      />
      <i className="fas fa-search search-icon"></i>
    </div>
  );
};

export default SearchBox;
```

### ۳.۳ **FilterBar.js**
```javascript
import React from 'react';
import './FilterBar.css';

const FilterBar = ({ 
  filters = [], 
  onFilterChange, 
  className = '' 
}) => {
  const handleFilterChange = (filterKey, value) => {
    if (onFilterChange) {
      onFilterChange(filterKey, value);
    }
  };

  return (
    <div className={`filter-bar ${className}`}>
      {filters.map((filter) => (
        <div key={filter.key} className="filter-item">
          {filter.label && (
            <label className="filter-label">{filter.label}</label>
          )}
          <select
            className="filter-select"
            value={filter.value || ''}
            onChange={(e) => handleFilterChange(filter.key, e.target.value)}
          >
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
};

export default FilterBar;
```

### ۳.۴ **LoadingSpinner.js**
```javascript
import React from 'react';
import './LoadingSpinner.css';

const LoadingSpinner = ({ 
  size = 'medium', 
  text = 'در حال بارگذاری...', 
  className = '' 
}) => {
  return (
    <div className={`loading-spinner ${size} ${className}`}>
      <div className="spinner"></div>
      {text && <div className="loading-text">{text}</div>}
    </div>
  );
};

export default LoadingSpinner;
```

### ۳.۵ **Modal.js**
```javascript
import React, { useEffect, useCallback } from 'react';
import './Modal.css';

const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  size = 'medium',
  className = '' 
}) => {
  const handleEscape = useCallback((e) => {
    if (e.key === 'Escape') {
      onClose();
    }
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, handleEscape]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className={`modal-content ${size} ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button 
            className="modal-close-btn" 
            onClick={onClose}
            aria-label="بستن مودال"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
```

---

## 📝 **مرحله ۴: کامپوننت‌های فرم**

### ۴.۱ **OrderForm.js**
```javascript
import React, { useState, useCallback } from 'react';
import { useOrders } from '../../hooks/useOrders';
import { useCustomers } from '../../hooks/useCustomers';
import Accordion from '../common/Accordion';
import CustomerForm from './CustomerForm';
import OrderItemsForm from './OrderItemsForm';
import './OrderForm.css';

const OrderForm = () => {
  const { addOrder, loading } = useOrders();
  const { customers } = useCustomers();
  
  const [formData, setFormData] = useState({
    customer: {
      name: '',
      phone: '',
      city: '',
      address: ''
    },
    order: {
      orderDate: new Date().toISOString().split('T')[0],
      deliveryDate: '',
      notes: ''
    },
    items: []
  });

  const [errors, setErrors] = useState({});

  const handleCustomerChange = useCallback((customerData) => {
    setFormData(prev => ({
      ...prev,
      customer: { ...prev.customer, ...customerData }
    }));
  }, []);

  const handleOrderChange = useCallback((orderData) => {
    setFormData(prev => ({
      ...prev,
      order: { ...prev.order, ...orderData }
    }));
  }, []);

  const handleItemsChange = useCallback((items) => {
    setFormData(prev => ({
      ...prev,
      items
    }));
  }, []);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.customer.name.trim()) {
      newErrors.customerName = 'نام مشتری الزامی است';
    }

    if (!formData.customer.phone.trim()) {
      newErrors.customerPhone = 'شماره تماس الزامی است';
    }

    if (!formData.order.orderDate) {
      newErrors.orderDate = 'تاریخ سفارش الزامی است';
    }

    if (!formData.order.deliveryDate) {
      newErrors.deliveryDate = 'تاریخ تحویل الزامی است';
    }

    if (formData.items.length === 0) {
      newErrors.items = 'حداقل یک آیتم الزامی است';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const orderData = {
        customerName: formData.customer.name,
        customerPhone: formData.customer.phone,
        customerCity: formData.customer.city,
        customerAddress: formData.customer.address,
        orderDate: formData.order.orderDate,
        deliveryDate: formData.order.deliveryDate,
        notes: formData.order.notes,
        items: formData.items
      };

      await addOrder(orderData);
      
      // Reset form
      setFormData({
        customer: { name: '', phone: '', city: '', address: '' },
        order: { 
          orderDate: new Date().toISOString().split('T')[0], 
          deliveryDate: '', 
          notes: '' 
        },
        items: []
      });
      
      setErrors({});
    } catch (error) {
      console.error('خطا در ثبت سفارش:', error);
    }
  };

  const customerActions = (
    <div className="form-actions">
      <button type="button" className="btn btn-outline btn-sm">
        <i className="fas fa-search"></i> جستجو
      </button>
      <button type="button" className="btn btn-outline btn-sm">
        <i className="fas fa-history"></i> سوابق
      </button>
      <button type="button" className="btn btn-outline btn-sm">
        <i className="fas fa-eraser"></i> پاک کردن
      </button>
    </div>
  );

  return (
    <form className="order-form" onSubmit={handleSubmit}>
      <div className="accordion-container">
        <Accordion
          title="اطلاعات مشتری"
          icon="fas fa-user"
          defaultOpen={true}
          actions={customerActions}
        >
          <CustomerForm
            data={formData.customer}
            onChange={handleCustomerChange}
            errors={errors}
          />
        </Accordion>

        <Accordion
          title="اطلاعات سفارش"
          icon="fas fa-calendar"
        >
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="order-date">تاریخ سفارش:</label>
              <input
                type="date"
                id="order-date"
                className="form-control"
                value={formData.order.orderDate}
                onChange={(e) => handleOrderChange({ orderDate: e.target.value })}
                required
              />
              {errors.orderDate && (
                <div className="error-message">{errors.orderDate}</div>
              )}
            </div>
            <div className="form-group">
              <label htmlFor="delivery-date">تاریخ تحویل:</label>
              <input
                type="date"
                id="delivery-date"
                className="form-control"
                value={formData.order.deliveryDate}
                onChange={(e) => handleOrderChange({ deliveryDate: e.target.value })}
                required
              />
              {errors.deliveryDate && (
                <div className="error-message">{errors.deliveryDate}</div>
              )}
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="order-notes">توضیحات سفارش:</label>
            <textarea
              id="order-notes"
              className="form-control"
              rows="3"
              value={formData.order.notes}
              onChange={(e) => handleOrderChange({ notes: e.target.value })}
            />
          </div>
        </Accordion>

        <Accordion
          title="آیتم‌های سفارش"
          icon="fas fa-tshirt"
        >
          <OrderItemsForm
            items={formData.items}
            onChange={handleItemsChange}
            errors={errors}
          />
        </Accordion>
      </div>

      <div className="form-actions">
        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={loading}
        >
          <i className="fas fa-save"></i> ثبت سفارش
        </button>
      </div>
    </form>
  );
};

export default OrderForm;
```

---

## 🎯 **نکات مهم برای ادامه**

### **اولویت‌بندی مراحل بعدی:**
1. **کامپوننت‌های لیست** (OrderList, CustomerList, CatalogGrid)
2. **کامپوننت‌های مودال** (UploadModal, EditModal, DimensionsModal)
3. **منطق پیچیده** (سیستم آپلود، مدیریت خانواده‌ها)
4. **بهینه‌سازی** (Performance, Memory, Bundle size)
5. **تست و مقایسه** (Unit tests, Integration tests, Performance tests)

### **نکات فنی:**
1. **حفظ منطق:** تمام منطق business از app.js حفظ شود
2. **State Management:** از Context API و Custom Hooks استفاده شود
3. **Performance:** از React.memo و useMemo استفاده شود
4. **Error Handling:** سیستم مدیریت خطا پیاده‌سازی شود
5. **Testing:** تست‌های unit و integration نوشته شود

### **ساختار فایل‌ها:**
```
frontend/src/
├── hooks/
│   ├── useDatabase.js
│   ├── useOrders.js
│   ├── useCustomers.js
│   ├── useCatalog.js
│   ├── useFileUpload.js
│   └── index.js
├── contexts/
│   ├── AppContext.js
│   ├── NotificationContext.js
│   └── index.js
├── components/
│   ├── common/
│   │   ├── Accordion.js
│   │   ├── SearchBox.js
│   │   ├── FilterBar.js
│   │   ├── LoadingSpinner.js
│   │   └── Modal.js
│   ├── forms/
│   │   ├── OrderForm.js
│   │   ├── CustomerForm.js
│   │   ├── SizeForm.js
│   │   └── SetForm.js
│   └── index.js
└── docs/
    ├── current-features.md
    ├── database-schema.md
    ├── ui-components.md
    └── migration-plan.md
```

---

## 📊 **پیشرفت کلی**

- ✅ **مرحله ۱:** آماده‌سازی و تحلیل (100%)
- 🔄 **مرحله ۲:** Hooks و Context (50%)
- ⏳ **مرحله ۳:** کامپوننت‌های مشترک (0%)
- ⏳ **مرحله ۴:** کامپوننت‌های فرم (0%)
- ⏳ **مرحله ۵:** کامپوننت‌های لیست (0%)
- ⏳ **مرحله ۶:** کامپوننت‌های مودال (0%)
- ⏳ **مرحله ۷:** منطق پیچیده (0%)
- ⏳ **مرحله ۸:** بهینه‌سازی (0%)
- ⏳ **مرحله ۹:** تست و مقایسه (0%)

**پیشرفت کلی:** 15%
